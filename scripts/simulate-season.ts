import { recruit, shareVictory, train, trainedStats, type Trial } from "./warrior-progression.ts";
import { createWarriorFromTemplate, getStrongestUnlockedTemplateForRace, getWarriorTemplateById } from "../src/combat/catalog.ts";
import { simulateV2Outcome } from "../src/combat/engine.ts";
import { SeededRng } from "../src/combat/random.ts";
import type { Race, StatLine } from "../src/combat/types.ts";
import { arrivals, threshold } from "./simulate-population.ts";

// Repeating investment priorities: attack, salary, warrior slot, training.
export const plans = {
  attacks: "AAASAAWT",
  salary: "SASWSATA",
  army: "WASAWATA",
  training: "TATWSATA",
  balanced: "ASAWATAS",
};
const names = Object.keys(plans) as (keyof typeof plans)[];
const races: Race[] = ["Human", "Orc", "Elf", "Dwarf", "Goblin"];
const berserker = getWarriorTemplateById("dwarf-berserker");

function createLord(id: number, start: number, seed: number) {
  const plan = names[(id + seed) % 5]!;
  const race = ((id % 5) * 2 + Math.floor(id / 5) + seed) % 5;
  const starter = getStrongestUnlockedTemplateForRace(races[race]!, 1);
  return { id, start, plan, race, units: [recruit(starter)],
    level: 1, xp: 0, gold: 720 - starter.cost, salary: 0, attacks: 5, training: 0, slots: 1,
    bank: 0, points: 0, choices: 0, spent: 0, lost: 0, wins: 0, draws: 0,
    unlock: 0, bought: 0, level30: 0, level7: 0, uphill: 0 };
}
type Lord = ReturnType<typeof createLord>;

export function multiplier(gap: number) {
  return gap < -5 ? 0.5 + (gap + 5) * 0.05 : 1 + gap * 0.1;
}

function invest(l: Lord) {
  const plan = plans[l.plan];
  while (l.points > 0) {
    const choice = plan[l.choices % plan.length];
    const cost = choice === "A" && l.attacks >= 25 ? 2 : 1;
    if (l.points < cost) break;
    l.choices++;
    l.points -= cost;
    if (choice === "A") l.attacks++;
    if (choice === "S") l.salary++;
    if (choice === "W") l.slots++;
    if (choice === "T") l.training++;
  }
}

function buy(l: Lord, day: number, slotsFirst: boolean) {
  if (l.unlock && !l.bought) {
    if (l.gold < berserker.cost) return;
    l.gold -= berserker.cost;
    l.bought = day;
    if (l.units.length >= l.slots) l.units.sort((a,b) => b.template.cost - a.template.cost).pop();
    l.units.push(recruit(berserker));
  }
  const initialCount = l.units.length;
  for (let offset = 0; offset < l.slots; offset++) {
    const i = slotsFirst ? (initialCount + offset) % l.slots : offset;
    const old = l.units[i];
    if (old?.template.id === berserker.id) continue;
    const race = old?.template.race ?? races[(l.race + i) % 5]!;
    const next = getStrongestUnlockedTemplateForRace(race, l.level);
    if (!old && i > l.units.length) continue;
    if (next.cost > l.gold || old?.template.id === next.id) continue;
    l.gold -= next.cost;
    l.units[i] = recruit(next);
  }
}

function army(l: Lord, trial?: Trial) {
  const id = String(l.id);
  const warriors = l.units.map((unit, i) => {
    const {template, sessions} = unit;
    const w = createWarriorFromTemplate(template, id + "-" + i, template.className);
    if (trial) return { ...w, stats: trainedStats(unit, trial.stat) };
    const bonus = Math.min(25, Math.floor(sessions / 10));
    for (const key of Object.keys(w.stats) as (keyof StatLine)[]) {
      w.stats[key] = Math.round(w.stats[key] * (1 + bonus / 100));
    }
    return w;
  });
  return { lordId: id, lordName: id, level: l.level, warriors };
}

export function season(batch: 0 | 5 | 10, seed: number, winsRequired = 10, slotsFirst = false, catchUp = false, trial?: Trial) {
  const rng = new SeededRng(seed);
  const roster = arrivals(batch).map((day, i) => createLord(i, day, seed));
  const teams = roster.map(l => army(l, trial));
  const trainingRng = new SeededRng(seed + 100000);
  const totals = roster.map(() => ({ sessions: 0, trainingWins: 0, trainingDraws: 0, trainingXP: 0, pvpXP: 0, survivors: 0 }));
  for (let day = 1; day <= 90; day++) {
    const active = roster.filter(l => l.start <= day);
    for (const l of active) {
      if (day > l.start) l.gold += 50 + l.salary * 50;
      buy(l, day, slotsFirst);
      const sessions = 5 + l.training * l.units.length;
      const target = trial?.focus ? l.units.reduce((a,b) => a.template.cost >= b.template.cost ? a : b) : undefined;
      const total = totals[l.id]!;
      for (let i = 0; i < sessions; i++) {
        const unit = target ?? l.units[(i + day) % l.units.length]!;
        if (!trial) { unit.sessions++; continue; }
        const before = unit.xp;
        const outcome = train(unit, l.level, trial.stat, trainingRng.nextInt(1, 0xffffffff));
        total.sessions++;
        total.trainingWins += Number(outcome === "attacker_win");
        total.trainingDraws += Number(outcome === "draw");
        total.trainingXP += unit.xp - before;
      }
      teams[l.id] = army(l, trial);
      // Restore the five base attacks for each missed day, at most five extra per reset.
      const extra = catchUp && day - l.start < l.start - 1 ? 5 : 0;
      const available = l.bank + l.attacks + extra;
      l.lost += Math.max(0, available - 4 * l.attacks);
      l.bank = Math.min(4 * l.attacks, available);
    }
    for (let i = active.length - 1; i > 0; i--) {
      const j = rng.nextInt(0, i);
      [active[i], active[j]] = [active[j]!, active[i]!];
    }
    for (const l of active) {
      const used = new Set<number>();
      while (l.bank > 0) {
        let best = Infinity;
        const pool: Lord[] = [];
        for (const rival of active) {
          const gap = rival.level - l.level;
          if (rival === l || gap < -10 || gap > 15 || used.has(rival.id)) continue;
          const distance = Math.abs(gap);
          if (distance < best) { best = distance; pool.length = 0; }
          if (distance === best) pool.push(rival);
        }
        if (!pool.length) break;
        const rival = pool[rng.nextInt(0, pool.length - 1)]!;
        used.add(rival.id);
        const gap = rival.level - l.level;
        if (gap > 10) l.uphill++;
        l.bank--;
        l.spent++;
        const winners: string[] | undefined = trial ? [] : undefined;
        const team = teams[l.id]!;
        const outcome = simulateV2Outcome(team, teams[rival.id]!, rng.nextInt(1, 0xffffffff), winners);
        if (outcome === "defender_win") continue;
        if (outcome === "draw") l.draws++;
        else l.wins++;
        const reward = Math.round((outcome === "draw" ? 15 : 30) * l.level * multiplier(gap));
        if (winners?.length) {
          const survivors = l.units.filter((_, i) => winners.includes(team.warriors[i]!.id));
          const total = totals[l.id]!;
          shareVictory(survivors, reward, total.pvpXP);
          total.survivors += survivors.length;
          total.pvpXP += reward;
          teams[l.id] = army(l, trial);
        }
        l.xp += reward;
        l.gold += Math.floor(reward / 2);
        // Keep the first 300 XP fixed in every curve.
        if (l.xp >= 300 + (threshold(l.level) - 300) * winsRequired / 10) {
          l.level++;
          if (l.level === berserker.unlockLordLevel) l.unlock = day;
          l.points++;
          invest(l);
          buy(l, day, slotsFirst);
          teams[l.id] = army(l, trial);
        }
        if (l.unlock && !l.bought && l.gold >= berserker.cost) {
          buy(l, day, slotsFirst);
          teams[l.id] = army(l, trial);
        }
      }
      if (day - l.start === 6) l.level7 = l.level;
      if (day - l.start === 29) l.level30 = l.level;
    }
  }
  return roster.map(({units, ...l}) => ({ ...l, army: units.length,
    progression: trial ? { ...totals[l.id]!, warriors: units.map(({template, level, trainingXP, pvpXP}) =>
      ({ id: template.id, level, trainingXP, pvpXP })) } : undefined }));
}

if (import.meta.main) {
  const args = process.argv.slice(2).filter(a => !a.startsWith("--"));
  const runs = Number(args[0] ?? 1);
  const wins = Number(args[1] ?? 10);
  const start = Number(args[2] ?? 1001);
  const catchUp = process.argv.includes("--catch-up");
  const slotsFirst = process.argv.includes("--slots-first");
  if (![runs, wins, start].every(n => Number.isSafeInteger(n) && n > 0)) {
    throw new Error("Expected positive integers: runs, wins per level, starting seed");
  }
  for (const batch of [0, 10, 5] as const) {
    if (catchUp && batch === 0) continue;
    for (let seed = start; seed < start + runs; seed++) {
      const results = season(batch, seed, wins, slotsFirst, catchUp);
      console.log(JSON.stringify({ batch, seed, wins, slotsFirst, catchUp, results }));
    }
  }
}
