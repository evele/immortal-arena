import { simulateV2Outcome } from "../src/combat/engine.ts";
import type { BattleOutcome, StatLine, WarriorTemplate } from "../src/combat/types.ts";
import { trainerStats } from "./analyze-training.ts";
import { threshold } from "./simulate-population.ts";

const attributes: (keyof StatLine)[] = ["hp", "damage", "defense", "accuracy", "agility", "speed"];
export type Trial = { focus: boolean; stat: "balanced" | keyof StatLine };

export function recruit(template: WarriorTemplate) {
  return { template, sessions: 0, level: 1, xp: 0, trainingXP: 0, pvpXP: 0,
    trainer: Math.max(1, Math.round(template.unlockLordLevel * 0.75)), streak: 0 };
}
type Unit = ReturnType<typeof recruit>;

export function grant(unit: Unit, amount: number, source: "trainingXP" | "pvpXP") {
  unit[source] += amount;
  unit.xp += amount;
  while (unit.xp >= threshold(unit.level)) unit.level++;
}

export function shareVictory(survivors: Unit[], pool: number, offset: number) {
  if (!survivors.length) throw new Error("Victory requires survivors");
  const count = survivors.length;
  const base = Math.floor(pool / count);
  for (let i = 0; i < count; i++) {
    grant(survivors[(offset + i) % count]!, base + Number(i < pool % count), "pvpXP");
  }
}

export function trainedStats(unit: Unit, stat: Trial["stat"]) {
  const stats = { ...unit.template.stats };
  const points = unit.level - 1;
  attributes.forEach((key, i) => {
    const assigned = stat === "balanced" ? Math.floor((points + attributes.length - 1 - i) / attributes.length)
      : stat === key ? points : 0;
    stats[key] = Math.round(stats[key] * (1 + assigned * 0.06));
  });
  return stats;
}

export function trainingReward(level: number, trainer: number, outcome: BattleOutcome) {
  const win = Math.min(15 * trainer, 150 * level);
  return outcome === "attacker_win" ? win : outcome === "draw" ? Math.floor(win / 2) : 0;
}

export function train(unit: Unit, level: number, stat: Trial["stat"], seed: number) {
  const race = unit.template.race;
  const target = Math.min(unit.trainer, 10 * unit.level);
  const outcome = simulateV2Outcome(
    { lordId: "a", lordName: "Lord", level, warriors: [{ id: "a", name: "Trainee", race, stats: trainedStats(unit, stat) }] },
    { lordId: "b", lordName: "Arena", level, warriors: [{ id: "b", name: "Trainer", race, stats: trainerStats(target, "linear") }] },
    seed);
  grant(unit, trainingReward(unit.level, target, outcome), "trainingXP");
  unit.sessions++;
  // Simulated player policy, independent of the reward formula.
  unit.streak = outcome === "attacker_win" ? unit.streak + 1 : 0;
  if (unit.streak === 4) {
    unit.trainer = target + 1;
    unit.streak = 0;
  } else if (outcome !== "attacker_win") unit.trainer = Math.max(1, target - 1);
  return outcome;
}
