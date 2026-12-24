import assert from "node:assert/strict";
import { matrix, type World } from "./study-recovery-stages.ts";
import { plans } from "./simulate-season.ts";

type Row = World["rows"][number];
type Setup = Pick<World, "armed" | "batch" | "seed" | "rotation">;
const key = (w: Setup) => [w.armed, w.batch, w.seed, w.rotation].join("/");
const worlds: World[] = (await Bun.stdin.text()).trim().split("\n").map(line => JSON.parse(line));
assert.deepEqual(worlds.map(w => w.stage + key(w)).sort(), matrix.map(w => w.stage + key(w)).sort());

// Use contemporaneous controls: the historical standings used a different budget.
const controls = worlds.filter(w => w.stage === "A");
assert.equal(controls.length, 54);
for (const w of worlds) {
  assert.equal(w.startingGold, 750, "Every stage requires 750 starting gold");
  assert.equal(w.rows.length, 100);
  const old = controls.find(o => key(w) === key(o))!;
  const ids = new Map(old.rows.map(r => [r.id, r]));
  assert.equal(new Set(w.rows.map(r => r.id)).size, 100);
  for (const r of w.rows) {
    const ref = ids.get(r.id)!;
    for (const k of ["plan","policy","start"] as const)
      assert.deepEqual(r[k], ref[k], `${w.stage}/${key(w)}/${r.id}/${k}`);
    if (w.stage !== "E") assert.equal((r.pvpGold ?? 0) + (r.trainingGold ?? 0), 0);
    if (w.stage === "B") assert.equal(r.vsWounded, 0);
  }
}

const ratio = (n: number, d: number) => d ? +(100*n/d).toFixed(2) : null;
function summarize(rows: Row[]) {
  const sum = (f: (r: Row) => number) => rows.reduce((s,r) => s+f(r),0);
  const mean = (f: (r: Row) => number) => +(sum(f)/rows.length).toFixed(2);
  const matches = sum(r => r.wins+r.draws+r.losses);
  const wins = sum(r => r.wins);
  const wounded = sum(r => r.vsWounded ?? 0);
  const wonWounded = sum(r => r.wonVsWounded ?? 0);
  return {
    entries: rows.length, titles: rows.filter(r => r.rank === 1).length,
    top10: rows.filter(r => r.rank <= 10).length, rank: mean(r => r.rank),
    level: mean(r => r.level), xp: mean(r => r.xp), best: mean(r => r.best),
    matches, attacks: +(matches/rows.length).toFixed(2), winPct: ratio(wins, matches),
    woundedPct: ratio(wounded,matches), winVsWoundedPct: ratio(wonWounded,wounded),
    winVsHealthyPct: ratio(wins-wonWounded,matches-wounded),
    expired: mean(r => r.expired), sessions: mean(r => r.sessions), missedTraining: mean(r => r.missedTraining ?? 0),
    salary: mean(r => r.salary), rewards: mean(r => r.rewards),
    pvpGold: mean(r => r.pvpGold ?? 0), trainingGold: mean(r => r.trainingGold ?? 0),
    net: mean(r => r.salary+r.rewards-(r.pvpGold ?? 0)-(r.trainingGold ?? 0)),
    balance: mean(r => r.gold), buyers: rows.filter(r => r.bought).length,
  };
}
const summary = ["A","B","C","D","E"].map(stage => {
  const sample = worlds.filter(w => w.stage === stage);
  const rows = sample.flatMap(w => w.rows);
  const byPlan = (group: Row[]) => Object.fromEntries(Object.keys(plans).map(plan =>
    [plan, summarize(group.filter(r => r.plan === plan))]));
  return { stage, startingGold: sample[0]!.startingGold, seasons: sample.length, all: summarize(rows), plans: byPlan(rows),
    armed: byPlan(sample.filter(w => w.armed).flatMap(w => w.rows)),
    bare: byPlan(sample.filter(w => !w.armed).flatMap(w => w.rows)) };
});

// Store only displayed fields in the standalone viewer; share column names.
const columns = ["rank","day30","day60","byWins","combined","id","plan","policy","start",
  "xp","level","best","wins","draws","losses","defense"] as const;
const compact = worlds.map(({rows,...world}) => ({ ...world, rows: rows.map(r => columns.map(k => r[k])) }));
const payload = JSON.stringify(compact).replaceAll("<","\\u003c") +
  `.map(w=>({...w,rows:w.rows.map(row=>Object.fromEntries(${JSON.stringify(columns)}.map((k,i)=>[k,row[i]])))}))`;
const template = await Bun.file("scripts/standings.html").text();
await Bun.write("docs/recovery-stages.html", template.replace("/*SEASONS*/", () => payload));
await Bun.write("docs/recovery-stages.json", JSON.stringify(summary,null,2)+"\n");
console.log("Verified 270 seasons at 750 starting gold, with 54 matched sets of five.");
for (const s of summary) console.log(s.stage, Object.entries(s.plans).map(([p,r]) => `${p}: ${r.titles}`).join(", "));
