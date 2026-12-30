import { simulateV2Outcome } from "../src/combat/engine.ts";
import type { EquipmentMatchup, BattleOutcome, StatLine, WarriorTemplate } from "../src/combat/types.ts";
import { trainerStats } from "./analyze-training.ts";
import { threshold } from "./simulate-population.ts";

const attributes: (keyof StatLine)[] = ["hp", "damage", "defense", "accuracy", "agility", "speed"];
// Equipped training is available only as a historical simulation control.
export function useTrainingEquipment(args: readonly string[]) {
  if (args.includes("--armed") && args.includes("--barehand")) throw new Error("Conflicting training modes");
  return args.includes("--armed");
}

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
  special?: { stat: keyof StatLine; percent: number };
  adaptiveTrainer?: boolean;
  revivalCapPercent?: number;
  capReferenceHpPerGold?: number;
  trainingGoldPercent?: number;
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

export function sharePvpXP(survivors: Warrior[], pool: number, offset: number) {
  if (!survivors.length) throw new Error("PvP XP requires surviving attackers");
  const count = survivors.length;
  const base = Math.floor(pool / count);
  for (let i = 0; i < count; i++) {
    grant(survivors[(offset + i) % count]!, base + Number(i < pool % count), "pvpXP");
  }
}

export function trainedStats(unit: Warrior, stat: Trial["stat"], equipment?: StatLine, special?: Trial["special"]) {
  const stats = { ...unit.template.stats };
  const assigned = allocation(unit.level, stat);
  attributes.forEach(key => {
    stats[key] = stats[key] + assigned[key] * (key === "hp" ? 4 : 1) + (equipment?.[key] ?? 0);
  });
  if (special) stats[special.stat] = Math.round(stats[special.stat] * (1 + special.percent / 100));
  return stats;
}

export function trainingPayout(xp: number, outcome: BattleOutcome, percent: number, cap = Infinity) {
  return outcome === "attacker_win" ? Math.min(Math.round(xp * percent / 100), Math.floor(cap)) : 0;
}

export function nextTrainer(target: number, outcome: BattleOutcome, fractionLeft: number, attempts: number, misses: number) {
  if (outcome !== "attacker_win" || fractionLeft <= 0.25) return Math.max(1, target - 1);
  const lucky = misses >= 2 && misses * 2 > attempts;
  return fractionLeft > 0.75 && !lucky ? target + 1 : target;
}

export function trainingReward(level: number, trainer: number, outcome: BattleOutcome, tiered = false) {
  // 300 XP per personal level unit, divided by 20, 25 or 30 equal-level wins.
  const rate = !tiered || level < 50 ? 15 : level < 75 ? 12 : 10;
  const win = Math.min(rate * trainer, 150 * level);
  return outcome === "attacker_win" ? win : outcome === "draw" ? Math.floor(win / 2) : 0;
}

export function train(unit: Warrior, level: number, stat: Trial["stat"], seed: number, tiered = false, equipment?: StatLine,
  health?: { currentHp: number; remaining: Map<string, number> }, adaptive = false, special?: Trial["special"]) {
  if (health && health.currentHp <= 0) throw new Error("Fallen warriors cannot train");
  const race = unit.template.race;
  const target = Math.min(unit.trainer, 10 * unit.level);
  const stats = trainedStats(unit, stat, equipment, special);
  const rolls = adaptive ? { attempts: 0, misses: 0 } : undefined;
  const remaining = health?.remaining ?? (adaptive ? new Map<string, number>() : undefined);
  const outcome = simulateV2Outcome(
    { lordId: "a", lordName: "Lord", level, warriors: [{ id: "a", name: "Trainee", race, stats, currentHp: health?.currentHp ?? stats.hp }] },
    { lordId: "b", lordName: "Arena", level, warriors: [{ id: "b", name: "Trainer", race, stats: trainerStats(target, "linear") }] },
    seed, undefined, remaining, rolls);
  grant(unit, trainingReward(unit.level, target, outcome, tiered), "trainingXP");
  unit.sessions++;
  // Simulated player policy, independent of the reward formula.
  if (rolls && remaining) {
    unit.trainer = nextTrainer(target, outcome, (remaining.get("a") ?? 0) / stats.hp, rolls.attempts, rolls.misses);
    return outcome;
  }
  unit.streak = outcome === "attacker_win" ? unit.streak + 1 : 0;
  if (unit.streak === 4) {
    unit.trainer = target + 1;
    unit.streak = 0;
  } else if (outcome !== "attacker_win") unit.trainer = Math.max(1, target - 1);
  return outcome;
}
