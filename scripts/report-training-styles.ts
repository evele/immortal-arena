import { championshipRanks, pvpRecord } from "../src/standings.ts";
import type { season } from "./simulate-season.ts";
import { trainingStyles, type PersonalCurve, type TrainingStyle } from "./warrior-progression.ts";

type Audit = {
  seed: number; fatigue: string; personalCurve: PersonalCurve;
  styles: { assignments: TrainingStyle[]; rotation: number };
  warriors: { owner: number; sessions: number; day: number; level: number }[];
  rows: ReturnType<typeof season>;
};
const runs: Audit[] = (await Bun.stdin.text()).trim().split("\n").map(line => JSON.parse(line));
const coverage = new Map<string, Set<TrainingStyle>>();
const results = runs.flatMap(run => {
  if (run.fatigue !== "gradual" || JSON.stringify(run.personalCurve) !== JSON.stringify(runs[0]!.personalCurve) || run.rows.length !== 400)
    throw new Error("Expected 400-lord gradual audits with the same personal curve");
  const places = championshipRanks(run.rows.map(l => ({ xp: l.xp, battles: pvpRecord(l, l.record.defense) })));
  return run.rows.map((l, i) => {
    const style = run.styles.assignments[l.id]!;
    const key = `${run.seed}/${l.id}`;
    const seen = coverage.get(key) ?? new Set<TrainingStyle>();
    if (seen.has(style) || !trainingStyles.includes(style)) throw new Error(`Invalid assignment for ${key}`);
    seen.add(style);
    coverage.set(key, seen);
    return { l, style, place: places[i]! };
  });
});
for (const seen of coverage.values()) if (seen.size !== 3) throw new Error("Missing style rotation");
const milestones = runs.map(run => {
  const reached = run.warriors.filter(w => w.level >= 100);
  const final = run.rows.flatMap(l => l.progression!.warriors);
  const retained = final.filter(w => w.level >= 100).length;
  return { seed: run.seed, rotation: run.styles.rotation, recruits: run.warriors.length,
    reached: reached.length, owners: new Set(reached.map(w => w.owner)).size,
    final: final.length, retained, max: Math.max(...final.map(w => w.level)) };
});
const total = (key: "recruits" | "reached" | "owners" | "final" | "retained") =>
  milestones.reduce((sum, row) => sum + row[key], 0);
console.table(milestones);
console.log({ recruits: total("recruits"), reached: total("reached"), owners: total("owners"),
  reachedPct: 100 * total("reached") / total("recruits"),
  final: total("final"), retained: total("retained"), retainedPct: 100 * total("retained") / total("final") });
const pct = (a: number, b: number) => +(a * 100 / b).toFixed(2);
for (const style of trainingStyles) {
  const group = results.filter(r => r.style === style);
  const hires = runs.flatMap(r => r.warriors.filter(w => r.styles.assignments[w.owner] === style));
  if (hires.some(w => w.sessions > 109 * (91 - w.day))) throw new Error("Training beyond exhaustion");
  const levels = group.flatMap(({l}) => l.progression!.warriors.map(w => w.level)).sort((a,b) => a-b);
  const sum = (f: (lord: Audit["rows"][number]) => number) => group.reduce((n,r) => n + f(r.l), 0);
  const sessions = sum(l => l.progression!.sessions);
  const income = sum(l => l.progression!.trainingIncome);
  const healing = sum(l => l.recovery!.trainingGold);
  console.log({ style, entries: group.length, sessions,
    trainedPct: pct(hires.filter(w => w.sessions > 0).length, hires.length),
    expiredPct: pct(sum(l => l.recovery!.missedTraining), sum(l => l.recovery!.trainingIssued)),
    trainingWinPct: pct(sum(l => l.progression!.trainingWins), sessions),
    fallenPct: pct(sum(l => l.progression!.trainingFalls), sessions),
    gross: Math.round(income / group.length), net: Math.round((income - healing) / group.length),
    median: (levels[Math.floor((levels.length - 1)/2)]! + levels[Math.floor(levels.length/2)]!) / 2,
    max: levels.at(-1), at100: levels.filter(l => l >= 100).length,
    pvpAttackWinPct: pct(sum(l => l.wins), sum(l => l.spent)), meanXP: Math.round(sum(l => l.xp) / group.length),
    meanRank: +(group.reduce((n,r) => n + r.place, 0) / group.length).toFixed(2),
    top10: group.filter(r => r.place <= 10).length, titles: group.filter(r => r.place === 1).length });
}
