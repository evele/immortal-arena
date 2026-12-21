import { createWarriorFromTemplate, getStrongestUnlockedTemplateForRace } from "../src/combat/catalog.ts";
import { simulateBattle } from "../src/combat/engine.ts";
import { buildV2Model } from "../src/combat/models.ts";
import { SeededRng } from "../src/combat/random.ts";
import type { Race } from "../src/combat/types.ts";

const races: Race[] = ["Human", "Orc", "Elf", "Dwarf", "Goblin"];
const model = buildV2Model();
const days = 30;
const daily = 5;
type Policy = "random" | "nearest" | "fallback";
type Lord = { id: number; race: Race; start: number; level: number; xp: number; bank: number; spent: number; level2: number; uphill?: number; substitutes?: number };

export function arrivals(batch: 0 | 5 | 10) {
  return Array.from({ length: 100 }, (_, i) => batch && i >= 50 ? 2 + Math.floor((i - 50) / batch) : 1);
}

// Experimental progression only. Thresholds and rewards both grow with lord level.
export function threshold(level: number) {
  return 300 * level * (level + 1) / 2;
}

function side(lord: Lord) {
  const id = String(lord.id);
  const unit = getStrongestUnlockedTemplateForRace(lord.race, lord.level);
  return { lordId: id, lordName: id, level: lord.level, warriors: [createWarriorFromTemplate(unit, id, unit.className)] };
}

export function targetPool(attacker: Lord, active: Lord[], used: Set<number>, policy: Policy, maxAbove = 15) {
  const eligible = active.filter(l => l.id !== attacker.id && !used.has(l.id) && l.level >= attacker.level - 10 && l.level <= attacker.level + maxAbove);
  if (policy === "random" || !eligible.length) return eligible;
  const min = Math.min(...eligible.map(l => Math.abs(l.level - attacker.level)));
  return eligible.filter(l => Math.abs(l.level - attacker.level) === min);
}

// Experimental PvP substitute, separate from warrior training. Replaces at most one
// paid attack per day until level 4 when only higher-level rivals remain.
export function needsSubstitute(level: number, pool: Lord[], usedToday: boolean) {
  return !usedToday && level < 4 && pool.every(l => l.level > level);
}

export function simulate(starts: number[], policy: Policy, seed: number, maxAbove = 15) {
  const rng = new SeededRng(seed);
  const roster: Lord[] = starts.map((start, id) => ({
    id, start, race: races[id % races.length]!, level: 1, xp: 0, bank: 0, spent: 0, level2: 0,
  }));
  const snapshots: Lord[] = [];
  for (let day = 1; day < Math.max(...starts) + days; day++) {
    const active = roster.filter(l => l.start <= day);
    for (let i = active.length - 1; i > 0; i--) {
      const j = rng.nextInt(0, i);
      [active[i], active[j]] = [active[j]!, active[i]!];
    }
    for (const lord of active) {
      const age = day - lord.start + 1;
      lord.bank = Math.min(4 * daily, lord.bank + daily);
      const used = new Set<number>();
      let usedSubstitute = false;
      while (lord.bank > 0) {
        const pool = targetPool(lord, active, used, policy, maxAbove);
        let target: Lord;
        if (policy === "fallback" && needsSubstitute(lord.level, pool, usedSubstitute)) {
          target = { ...lord, id: -1, race: races[rng.nextInt(0, races.length - 1)]! };
          usedSubstitute = true;
          lord.substitutes = (lord.substitutes ?? 0) + 1;
        } else {
          if (!pool.length) break;
          target = pool[rng.nextInt(0, pool.length - 1)]!;
          used.add(target.id);
          if (target.level - lord.level > 10) lord.uphill = (lord.uphill ?? 0) + 1;
        }
        lord.bank--;
        lord.spent++;
        const { outcome } = simulateBattle({
          attacker: side(lord), defender: side(target), modelCode: model.code, seed: rng.nextInt(1, 0xffffffff),
        }, model);
        lord.xp += lord.level * (outcome === "attacker_win" ? 30 : outcome === "draw" ? 15 : 0);
        if (lord.xp >= threshold(lord.level)) {
          lord.level++;
          if (lord.level === 2) lord.level2 = age;
        }
      }
      // Older lords continue playing while later cohorts finish their own 30 days.
      if (age === days) snapshots.push({ ...lord });
    }
  }
  return snapshots;
}

function summarize(group: Lord[]) {
  const mean = (value: (l: Lord) => number) => group.reduce((sum, l) => sum + value(l), 0) / group.length;
  const pct = (test: (l: Lord) => boolean) => +(100 * mean(l => Number(test(l)))).toFixed(1);
  return {
    start: group[0]!.start, sample: group.length,
    level2by7: pct(l => l.level2 > 0 && l.level2 <= 7),
    stillLevel1: pct(l => l.level === 1),
    meanLevel30: +mean(l => l.level).toFixed(2),
    level7by30: pct(l => l.level >= 7),
    attacks: +mean(l => l.spent).toFixed(1),
    attacksAbove10: group.reduce((sum, l) => sum + (l.uphill ?? 0), 0),
    substitutes: +mean(l => l.substitutes ?? 0).toFixed(2),
  };
}

if (import.meta.main) {
  const maxAbove = process.argv.includes("--legacy-window") ? 10 : 15;
  const runs = Number(process.argv.slice(2).find(a => !a.startsWith("--")) ?? 20);
  if (!Number.isSafeInteger(runs) || runs < 1) throw new Error("Expected a positive run count");
  for (const batch of [0, 10, 5] as const) {
    const starts = arrivals(batch).filter(day => !process.argv.includes("--three-days") || day <= 3);
    const policies: Policy[] = process.argv.includes("--fallback") ? ["fallback"] : ["random", "nearest"];
    for (const policy of policies) {
      const results = Array.from({ length: runs }, (_, i) => simulate(starts, policy, 1001 + i, maxAbove)).flat();
      const cohorts = [...new Set(starts)].map(day => summarize(results.filter(l => l.start === day)));
      console.log(JSON.stringify({ batch, policy, maxAbove, cohorts }));
    }
  }
}
