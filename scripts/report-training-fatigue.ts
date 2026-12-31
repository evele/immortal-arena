import { getWarriorTemplateById } from "../src/combat/catalog.ts";
import { grant, personalThreshold, recruit, train } from "./warrior-progression.ts";
import type { season } from "./simulate-season.ts";

type Audit = {
  seed: number; fatigue?: string; personalCurve: string; dailyTrainingLimit?: number;
  warriors: { sessions: number }[]; rows: ReturnType<typeof season>;
};
const modes = ["control", "rewards", "steps", "gradual20"] as const;
const audits: Audit[] = (await Bun.stdin.text()).trim().split("\n").map(line => JSON.parse(line));
const seeds = new Set(audits.map(a => a.seed));
if (audits.some(a => a.personalCurve !== "quadratic" || a.dailyTrainingLimit !== undefined || a.rows.length !== 400))
  throw new Error("Expected uncapped 400-lord quadratic runs");
const pct = (n: number, total: number) => (100 * n / total).toFixed(2);
for (const mode of modes) {
  const group = audits.filter(a => (a.fatigue ?? "control") === mode);
  if (group.length !== seeds.size || new Set(group.map(a => a.seed)).size !== seeds.size)
    throw new Error(`Expected one ${mode} audit per seed`);
  const rows = group.flatMap(a => a.rows);
  const hires = group.flatMap(a => a.warriors);
  const levels = rows.flatMap(r => r.progression!.warriors.map(w => w.level)).sort((a,b) => a-b);
  const middle = Math.floor(levels.length / 2);
  const sum = (value: (row: typeof rows[number]) => number) => rows.reduce((n,r) => n + value(r), 0);
  const attempts = sum(r => r.progression!.sessions);
  const income = sum(r => r.progression!.trainingIncome);
  const healing = sum(r => r.recovery!.trainingGold);
  console.log({ mode, attempts, trainedPct: pct(hires.filter(w => w.sessions > 0).length, hires.length),
    winPct: pct(sum(r => r.progression!.trainingWins), attempts),
    fallenPct: pct(sum(r => r.progression!.trainingFalls), attempts),
    gross: Math.round(income / rows.length), net: Math.round((income - healing) / rows.length),
    median: (levels[middle]! + levels[levels.length - middle - 1]!) / 2,
    max: levels.at(-1), at100: levels.filter(l => l >= 100).length });
}

// Isolate a single attempt: no wounds, adaptive trainer changes or XP carryover.
const template = getWarriorTemplateById("elf-scout");
for (const attempt of [10, 11, 15, 20, 21, 30, 40, 50, 90]) {
  const results: Record<string, string> = {};
  for (const mode of ["steps", "gradual20"] as const) {
    let wins = 0;
    for (let seed = 1; seed <= 10000; seed++) {
      const unit = recruit(template);
      grant(unit, personalThreshold(19), "trainingXP");
      unit.trainer = 10;
      const result = train(unit, 20, "balanced", seed, false, undefined, undefined, false, undefined, undefined, mode, attempt);
      wins += Number(result === "attacker_win");
    }
    results[mode] = pct(wins, 10000);
  }
  console.log(attempt, results);
}
