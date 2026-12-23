import { simulateV2Outcome } from "../src/combat/engine.ts";
import type { EquipmentMatchup, BattleOutcome, StatLine, WarriorTemplate } from "../src/combat/types.ts";
import { trainerStats } from "./analyze-training.ts";
import { threshold } from "./simulate-population.ts";

const attributes: (keyof StatLine)[] = ["hp", "damage", "defense", "accuracy", "agility", "speed"];
export const rotations = {
  balanced: attributes,
  damageSpeed: ["damage", "speed"],
  damageAccuracy: ["damage", "accuracy"],
  hpDefense: ["hp", "defense"],
  agilitySpeed: ["agility", "speed"],
} as const;
export type Allocation = keyof typeof rotations | keyof StatLine;

export function allocation(level: number, plan: Allocation): StatLine {
  const cycle: readonly (keyof StatLine)[] = plan in rotations
    ? rotations[plan as keyof typeof rotations] : [plan as keyof StatLine];
  const result = { hp: 0, damage: 0, defense: 0, accuracy: 0, agility: 0, speed: 0 };
  const points = level - 1;
  cycle.forEach((key, index) => {
    result[key] += Math.floor(points / cycle.length) + Number(index < points % cycle.length);
  });
  return result;
}

export type Trial = {
  focus: boolean;
  stat: Allocation;
  tiered?: boolean;
  keepFrom?: number;
  skipBalancedTraining?: boolean;
};

export function recruit(template: WarriorTemplate) {
  return { template, matchup: {} as EquipmentMatchup, equipment: undefined as StatLine | undefined, sessions: 0, level: 1, xp: 0, trainingXP: 0, pvpXP: 0,
    trainer: Math.max(1, Math.round(template.unlockLordLevel * 0.75)), streak: 0 };
}
export type Warrior = ReturnType<typeof recruit>;

export function grant(unit: Warrior, amount: number, source: "trainingXP" | "pvpXP") {
  unit[source] += amount;
  unit.xp += amount;
  while (unit.xp >= threshold(unit.level)) unit.level++;
}

export function shareVictory(survivors: Warrior[], pool: number, offset: number) {
  if (!survivors.length) throw new Error("Victory requires survivors");
  const count = survivors.length;
  const base = Math.floor(pool / count);
  for (let i = 0; i < count; i++) {
    grant(survivors[(offset + i) % count]!, base + Number(i < pool % count), "pvpXP");
  }
}

export function trainedStats(unit: Warrior, stat: Trial["stat"], equipment?: StatLine) {
  const stats = { ...unit.template.stats };
  const assigned = allocation(unit.level, stat);
  attributes.forEach(key => {
    stats[key] = stats[key] + assigned[key] * (key === "hp" ? 4 : 1) + (equipment?.[key] ?? 0);
  });
  return stats;
}

export function trainingReward(level: number, trainer: number, outcome: BattleOutcome, tiered = false) {
  // 300 XP per personal level unit, divided by 20, 25 or 30 equal-level wins.
  const rate = !tiered || level < 50 ? 15 : level < 75 ? 12 : 10;
  const win = Math.min(rate * trainer, 150 * level);
  return outcome === "attacker_win" ? win : outcome === "draw" ? Math.floor(win / 2) : 0;
}

export function train(unit: Warrior, level: number, stat: Trial["stat"], seed: number, tiered = false, equipment?: StatLine) {
  const race = unit.template.race;
  const target = Math.min(unit.trainer, 10 * unit.level);
  const stats = trainedStats(unit, stat, equipment);
  const outcome = simulateV2Outcome(
    { lordId: "a", lordName: "Lord", level, warriors: [{ id: "a", name: "Trainee", race, stats }] },
    { lordId: "b", lordName: "Arena", level, warriors: [{ id: "b", name: "Trainer", race, stats: trainerStats(target, "linear") }] },
    seed);
  grant(unit, trainingReward(unit.level, target, outcome, tiered), "trainingXP");
  unit.sessions++;
  // Simulated player policy, independent of the reward formula.
  unit.streak = outcome === "attacker_win" ? unit.streak + 1 : 0;
  if (unit.streak === 4) {
    unit.trainer = target + 1;
    unit.streak = 0;
  } else if (outcome !== "attacker_win") unit.trainer = Math.max(1, target - 1);
  return outcome;
}
