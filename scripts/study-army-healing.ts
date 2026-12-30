import { useTrainingEquipment } from "./warrior-progression.ts";
import { simulateV2Outcome } from "../src/combat/engine.ts";
import { SeededRng } from "../src/combat/random.ts";
import { treatment } from "./study-apothecary.ts";
import { readMarket } from "./equipment.ts";
import { battleGold, season } from "./simulate-season.ts";
import type { BattleSide } from "../src/combat/types.ts";

type Snapshot = { team: BattleSide; gold: number };

export async function snapshots() {
  const market = readMarket(await Bun.file("docs/items-and-equipment.md").text());
  const rows: Snapshot[] = [];
  for (let rotation = 0; rotation < 3; rotation++) {
    season(0, 1001 + rotation, 10, false, false, { focus: true, stat: "balanced" }, 50, {
      market, armed: useTrainingEquipment(process.argv), rotation, fillFirst: true, revised: true,
      onMilestone: (team, gold) => rows.push({ team: structuredClone(team), gold }),
    });
  }
  return rows;
}

type Policy = "wait" | "revive" | "full";
const repeats = 10;

function session(rows: Snapshot[], seed: number, interval: number, policy: Policy, rate: number) {
  const rng = new SeededRng(seed);
  const lords = rows.map(({ team, gold }, i) => ({
    team: { ...team, warriors: team.warriors.map((w, j) => ({ ...w, id: i + "-" + j, currentHp: w.stats.hp })) },
    gold, spent: 0, earned: 0, attacks: 0, short: 0, noTarget: 0,
  }));
  const schedule = lords.flatMap(lord => {
    const start = rng.nextInt(0, 59);
    return Array.from({ length: 5 }, (_, i) => ({
      lord, time: start + 5 * i + rng.nextFloat(), choice: rng.nextFloat(), battle: rng.nextInt(1, 0xffffffff),
    }));
  }).sort((a,b) => a.time - b.time);
  const hp = new Map<string, number>();
  let period = 0;
  for (const { lord, time, choice, battle } of schedule) {
    if (Math.floor(time / interval) > period) {
      period = Math.floor(time / interval);
      for (const l of lords) for (const w of l.team.warriors) w.currentHp = w.stats.hp;
    }
    const pool = lords.filter(l => l !== lord && l.team.warriors.some(w => w.currentHp > 0));
    if (!pool.length) { lord.noTarget++; continue; }
    const target = pool[Math.floor(choice * pool.length)]!;
    // Revive before topping up survivors. Skip unaffordable treatments in roster order.
    let short = false;
    for (const fallen of [true, false]) {
      for (const w of lord.team.warriors) {
        if ((w.currentHp === 0) !== fallen || w.currentHp === w.stats.hp) continue;
        const heal = treatment(w.currentHp, w.stats.hp, lord.gold, policy, rate);
        if (!heal.cost && (policy === "full" || (fallen && policy === "revive"))) short = true;
        lord.spent += heal.cost;
        lord.gold -= heal.cost;
        w.currentHp = heal.hp;
      }
    }
    if (short) lord.short++;
    if (!lord.team.warriors.some(w => w.currentHp > 0)) continue;
    const result = simulateV2Outcome(lord.team, target.team, battle, undefined, hp);
    for (const side of [lord, target]) {
      for (const w of side.team.warriors) w.currentHp = hp.get(w.id) ?? 0;
    }
    const reward = battleGold(lord.team.level! * (result === "attacker_win" ? 30 : result === "draw" ? 15 : 0));
    lord.gold += reward;
    lord.earned += reward;
    lord.attacks++;
  }
  return lords;
}

export function study(rows: Snapshot[]) {
  return [50, 55].map(level => {
    const cohort = rows.filter(r => r.team.level === level);
    if (cohort.length < 2) throw new Error("Need at least two armies per level");
    const mean = (values: number[]) => +(values.reduce((a,b) => a+b, 0) / values.length).toFixed(3);
    const results = [];
    for (const interval of [15, 30, 60]) {
      for (const policy of ["wait", "revive", "full"] as const) {
        for (const rate of policy === "wait" ? [0] : [1, 2, 4, 8]) {
          const runs = Array.from({ length: repeats }, (_, i) =>
            session(cohort, 8001 + i, interval, policy, rate || 1)).flat();
          results.push({ interval, policy, hpPerGold: rate || null,
            attacks: mean(runs.map(l => l.attacks)), earned: mean(runs.map(l => l.earned)),
            spent: mean(runs.map(l => l.spent)), net: mean(runs.map(l => l.earned - l.spent)),
            completed: runs.filter(l => l.attacks === 5).length,
            short: runs.filter(l => l.short > 0).length,
            negative: runs.filter(l => l.earned < l.spent).length,
            noTarget: runs.filter(l => l.noTarget > 0).length });
        }
      }
    }
    return { level, armies: cohort.length, sessions: cohort.length * repeats,
      warriors: mean(cohort.map(r => r.team.warriors.length)),
      hp: mean(cohort.map(r => r.team.warriors.reduce((sum,w) => sum + w.stats.hp, 0))),
      wipe: [1,2,4,8].map(rate => ({ hpPerGold: rate, cost: mean(cohort.map(r =>
        r.team.warriors.reduce((sum,w) => sum + Math.ceil(w.stats.hp / rate), 0))) })),
      results };
  });
}

if (import.meta.main) console.log(JSON.stringify(study(await snapshots()), null, 2));
