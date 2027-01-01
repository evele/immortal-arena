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

// Named curves preserve the earlier experiments. The calibrated curve keeps 300 XP at L1.
export type PersonalCurve = "linear" | "quadratic" | "late" | { readonly slope: number; readonly quadratic: number };
export const DEFAULT_PERSONAL_CURVE = { slope: 135, quadratic: 1 } as const satisfies PersonalCurve;
export type TrainingFatigue = "rewards" | "steps" | "gradual20" | "gradual";
export const trainingStyles = ["specialist", "balanced", "efficient"] as const;
export type TrainingStyle = typeof trainingStyles[number];

// The attempt is one-based. The first ten are always at full performance.
export function trainingPercent(mode: TrainingFatigue, attempt: number) {
  const excess = Math.max(0, attempt - 10);
  if (mode === "gradual" || mode === "gradual20") return Math.max(mode === "gradual" ? 0 : 20, 100 - excess);
  const steps = Math.ceil(excess / 10);
  return mode === "steps" ? Math.max(20, 100 - 10 * steps) : Math.max(10, 100 - 25 * steps);
}

export function trainingStats(stats: StatLine, percent: number): StatLine {
  if (percent <= 0) throw new Error("Exhausted warrior cannot train");
  if (percent === 100) return stats;
  const scale = (value: number) => Math.max(1, Math.round(value * percent / 100));
  return { hp: stats.hp, damage: scale(stats.damage), defense: scale(stats.defense),
    accuracy: scale(stats.accuracy), agility: scale(stats.agility), speed: scale(stats.speed) };
}

// Cumulative threshold to leave level L. Sum the per-level surcharge k*(L-start)^2.
export function personalThreshold(level: number, curve: PersonalCurve = DEFAULT_PERSONAL_CURVE) {
  if (typeof curve === "object") {
    // Sum 300 + slope*(L-1) + quadratic*(L-1)^2. Preserve the first 300 XP.
    const pairs = level * (level - 1);
    return 300 * level + curve.slope * pairs / 2 + curve.quadratic * (pairs * (2 * level - 1) / 6);
  }
  if (curve === "linear") return threshold(level);
  const n = Math.max(0, level - (curve === "late" ? 50 : 1));
  return threshold(level) + (curve === "late" ? 2 : 1) * n * (n + 1) * (2 * n + 1);
}

export type Trial = {
  personalCurve?: PersonalCurve;
  trainingFatigue?: TrainingFatigue;
  trainingStyles?: readonly TrainingStyle[];
  // Optional study only: shared credits, per-warrior limit across both resets.
  dailyTrainingLimit?: number;
  // Optional simulation policy; prefer a class once owned by the selected lord.
  trainingPreference?: { lordId: number; template: string; untilBerserker: boolean };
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

// The queue is already ordered by preference. Skip unavailable warriors for this visit.
export function chooseTrainee(queue: readonly Warrior[], used: ReadonlyMap<Warrior, number>, style: TrainingStyle) {
  let best: Warrior | undefined;
  let highest = 0;
  for (const w of queue) {
    const performance = trainingPercent("gradual", (used.get(w) ?? 0) + 1);
    if (performance <= highest) continue;
    if (style === "specialist" || (style === "balanced" && performance >= 80) || performance === 100) return w;
    highest = performance;
    best = w;
  }
  return best;
}

export function grant(unit: Warrior, amount: number, source: "trainingXP" | "pvpXP", curve?: PersonalCurve) {
  unit[source] += amount;
  unit.xp += amount;
  while (unit.xp >= personalThreshold(unit.level, curve)) unit.level++;
}

export function sharePvpXP(survivors: Warrior[], pool: number, offset: number, curve?: PersonalCurve) {
  if (!survivors.length) throw new Error("PvP XP requires surviving attackers");
  const count = survivors.length;
  const base = Math.floor(pool / count);
  for (let i = 0; i < count; i++) {
    grant(survivors[(offset + i) % count]!, base + Number(i < pool % count), "pvpXP", curve);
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
  // The reward rate is independent of the personal XP curve.
  const rate = !tiered || level < 50 ? 15 : level < 75 ? 12 : 10;
  const win = Math.min(rate * trainer, 150 * level);
  return outcome === "attacker_win" ? win : outcome === "draw" ? Math.floor(win / 2) : 0;
}

export function train(unit: Warrior, level: number, stat: Trial["stat"], seed: number, tiered = false, equipment?: StatLine,
  health?: { currentHp: number; remaining: Map<string, number> }, adaptive = false, special?: Trial["special"], curve?: PersonalCurve,
  fatigue?: TrainingFatigue, attempt = 1) {
  if (health && health.currentHp <= 0) throw new Error("Fallen warriors cannot train");
  const race = unit.template.race;
  const target = Math.min(unit.trainer, 10 * unit.level);
  const percent = fatigue ? trainingPercent(fatigue, attempt) : 100;
  const stats = trainingStats(trainedStats(unit, stat, equipment, special), fatigue === "rewards" ? 100 : percent);
  const rolls = adaptive ? { attempts: 0, misses: 0 } : undefined;
  const remaining = health?.remaining ?? (adaptive ? new Map<string, number>() : undefined);
  const outcome = simulateV2Outcome(
    { lordId: "a", lordName: "Lord", level, warriors: [{ id: "a", name: "Trainee", race, stats, currentHp: health?.currentHp ?? stats.hp }] },
    { lordId: "b", lordName: "Arena", level, warriors: [{ id: "b", name: "Trainer", race, stats: trainerStats(target, "linear") }] },
    seed, undefined, remaining, rolls);
  const xp = trainingReward(unit.level, target, outcome, tiered);
  grant(unit, fatigue === "rewards" ? Math.floor(xp * percent / 100) : xp, "trainingXP", curve);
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
