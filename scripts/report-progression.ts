import type { season } from "./simulate-season.ts";
import type { Trial } from "./warrior-progression.ts";

type Lord = ReturnType<typeof season>[number];
type World = { batch: number; trial: Trial; seed: number; results: Lord[] };
const input = await Bun.stdin.text();
const worlds: World[] = input.trim().split("\n").map(line => JSON.parse(line));
const round = (n: number) => Number(n.toFixed(2));
function summarize(group: string, rows: Lord[]) {
  const units = rows.flatMap(l => l.progression!.warriors);
  const levels = units.map(w => w.level).sort((a,b) => a-b);
  const sum = (get: (l: Lord) => number) => rows.reduce((v,l) => v + get(l), 0);
  const mean = (get: (l: Lord) => number) => round(sum(get) / rows.length);
  const training = sum(l => l.progression!.trainingXP);
  const pvp = sum(l => l.progression!.pvpXP);
  const sessions = sum(l => l.progression!.sessions);
  const battles = sum(l => l.spent);
  return { group, lords: rows.length, lord90: mean(l => l.level), boughtPct: mean(l => l.bought ? 100 : 0),
    battles, drawPct: round(100 * sum(l => l.draws) / battles),
    survivorsPerWin: round(sum(l => l.progression!.survivors) / sum(l => l.wins)),
    sessions, trainingWinPct: round(100 * sum(l => l.progression!.trainingWins) / sessions),
    trainingXpPct: round(100 * training / (training + pvp)),
    retainedXpPct: round(100 * units.reduce((v,w) => v + w.pvpXP + w.trainingXP, 0) / (training + pvp)),
    warriors: levels.length, median: levels[Math.floor(levels.length / 2)], p90: levels[Math.floor(levels.length * 0.9)],
    max: levels.at(-1), atLeast100: levels.filter(n => n >= 100).length,
    berserkersAtLeast100: units.filter(w => w.id === "dwarf-berserker" && w.level >= 100).length, bestPerLord: mean(l => Math.max(...l.progression!.warriors.map(w => w.level))) };
}

const report = [];
function variant(w: World) {
  return w.trial.focus ? "focus-" + w.trial.stat : w.trial.stat;
}
for (const label of new Set(worlds.map(variant))) {
  const set = worlds.filter(w => variant(w) === label);
  const rows = set.flatMap(w => w.results);
  report.push(summarize(label, rows));
  if (label !== "balanced" && label !== "focus-balanced") continue;
  for (const plan of new Set(rows.map(l => l.plan))) {
    report.push(summarize(label + "-plan-" + plan, rows.filter(l => l.plan === plan)));
  }
  if (label !== "balanced") continue;
  const reference = set.filter(w => w.seed === 1001);
  if (reference.length) report.push(summarize("balanced-1001", reference.flatMap(w => w.results)));
  for (const batch of new Set(set.map(w => w.batch))) {
    const schedule = set.filter(w => w.batch === batch).flatMap(w => w.results);
    for (const day of new Set([1, Math.max(...schedule.map(l => l.start))])) {
      report.push(summarize("batch-" + batch + "-day-" + day, schedule.filter(l => l.start === day)));
    }
  }
}
console.log(JSON.stringify(report, null, 2));
