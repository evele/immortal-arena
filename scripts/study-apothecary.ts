import { STARTING_GOLD } from "../src/economy.ts";
import { createWarriorFromTemplate, getStrongestUnlockedTemplateForRace } from "../src/combat/catalog.ts";
import { simulateBattle } from "../src/combat/engine.ts";
import { buildV2Model } from "../src/combat/models.ts";
import { SeededRng } from "../src/combat/random.ts";

const model = buildV2Model();
const starters = (["Human", "Orc", "Elf", "Dwarf", "Goblin"] as const)
  .map(race => getStrongestUnlockedTemplateForRace(race, 1));

type World = "humans" | "passive" | "active";
type Policy = "wait" | "revive" | "full";
type Trial = { world: World; interval: 15 | 30 | 60; start: number; policy: Policy; hpPerGold: number };

export function healingCost(missingHp: number, hpPerGold: number) {
  return Math.ceil(missingHp / hpPerGold);
}

export function treatment(hp: number, max: number, gold: number, policy: Policy, hpPerGold: number) {
  const cost = healingCost(max - hp, hpPerGold);
  if (policy === "wait" || (policy === "revive" && hp > 0) || cost > gold) return { hp, cost: 0 };
  return { hp: max, cost };
}

export function opening(seed: number, trial: Trial) {
  const rng = new SeededRng(seed);
  const lords = Array.from({ length: trial.world === "humans" ? 5 : 15 }, (_, i) => {
    const unit = starters[i % 5]!;
    const id = String(i);
    const warrior = createWarriorFromTemplate(unit, id, unit.className);
    return {
      id, human: i < 5, warrior, max: unit.stats.hp, hp: unit.stats.hp, gold: trial.start - unit.cost,
      attacks: 0, spent: 0, earned: 0, dead: 0, noTarget: 0, incomingNpc: 0,
    };
  });
  // Precompute opportunities so changes in healing never shift the schedule or random draws.
  const events = lords.flatMap(lord => {
    if (!lord.human && trial.world === "passive") return [];
    const start = rng.nextInt(0, 59);
    return Array.from({ length: 5 }, (_, i) => ({
      lord, time: start + i * 5 + rng.nextFloat(), choice: rng.nextFloat(), battle: rng.nextInt(1, 0xffffffff),
    }));
  }).sort((a, b) => a.time - b.time);

  type Lord = typeof lords[number];
  const side = (l: Lord) => ({ lordId: l.id, lordName: l.id, level: 1, warriors: [{ ...l.warrior, currentHp: l.hp }] });
  let period = 0;
  for (const { lord, time, choice, battle } of events) {
    if (Math.floor(time / trial.interval) > period) {
      period = Math.floor(time / trial.interval);
      for (const l of lords) l.hp = l.max;
    }
    const pool = lords.filter(l => l !== lord && l.hp > 0);
    if (!pool.length) {
      lord.noTarget++;
      continue;
    }
    const heal = treatment(lord.hp, lord.max, lord.gold, trial.policy, trial.hpPerGold);
    lord.hp = heal.hp;
    lord.gold -= heal.cost;
    lord.spent += heal.cost;
    if (!lord.hp) {
      lord.dead++;
      continue;
    }
    const target = pool[Math.floor(choice * pool.length)]!;
    const { outcome, metrics } = simulateBattle({
      attacker: side(lord), defender: side(target), modelCode: model.code, seed: battle,
    }, model);
    lord.hp = metrics.attackerRemainingHp;
    target.hp = metrics.defenderRemainingHp;
    lord.attacks++;
    if (!lord.human) target.incomingNpc++;
    const prize = outcome === "attacker_win" ? 15 : outcome === "draw" ? 7 : 0;
    lord.earned += prize;
    lord.gold += prize;
  }
  return lords.slice(0, 5);
}

function summarize(trial: Trial) {
  const players = Array.from({ length: 200 }, (_, i) => opening(1001 + i, trial)).flat();
  const mean = (key: "attacks" | "earned" | "spent" | "dead" | "noTarget" | "incomingNpc") =>
    players.reduce((sum, p) => sum + p[key], 0) / players.length;
  const startersHuman = players.filter(p => p.warrior.race === "Human");
  return {
    ...trial, attacks: mean("attacks"), earned: mean("earned"), spent: mean("spent"),
    dead: mean("dead"), noTarget: mean("noTarget"), incomingNpc: mean("incomingNpc"),
    completed: players.filter(p => p.attacks === 5).length,
    humanRaceAttacks: startersHuman.reduce((sum, p) => sum + p.attacks, 0) / startersHuman.length,
  };
}

if (import.meta.main) {
  const results = [];
  for (const world of ["humans", "passive", "active"] as const)
    for (const interval of [15, 30, 60] as const)
      for (const start of [720, STARTING_GOLD])
        for (const policy of ["wait", "revive", "full"] as const)
          for (const hpPerGold of policy === "wait" ? [1] : [4, 2, 1])
            results.push(summarize({ world, interval, start, policy, hpPerGold }));
  console.log(JSON.stringify(results, null, 2));
}
