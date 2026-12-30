import { profiles, type Profile } from "./rival-choice.ts";

type Row = {
  id: number; profile: Profile; plan: string; treatment: string; start: number; race: number;
  level: number; rank: number; wins: number; attacks: number; xp: number; higher: number; lower: number; known: number;
};
type World = {seed: number; batch: number; shift: number; rows: Row[]};
const worlds: World[] = JSON.parse(await Bun.stdin.text());
const rotation = new Map<string, Set<Profile>>();
for (const w of worlds) {
  if (w.rows.length !== 400) throw Error("Expected 400 players");
  for (const profile of profiles) {
    const group = w.rows.filter(r => r.profile === profile);
    if (group.length !== 80) throw Error("Unbalanced targeting");
    const plans = new Set(group.map(r => r.plan));
    if (plans.size !== 17) throw Error("Missing plan");
    for (const plan of plans) {
      if (group.filter(r => r.plan === plan).length !== (plan === "balanced" ? 16 : 4))
        throw Error("Unbalanced investment plans");
    }
  }
  for (const r of w.rows) {
    const key = [w.seed,w.batch,r.id,r.race,r.plan,r.start].join("/");
    if (!rotation.has(key)) rotation.set(key,new Set());
    const seen = rotation.get(key)!;
    if (seen.has(r.profile)) throw Error("Repeated profile");
    seen.add(r.profile);
  }
}
if (!worlds.length || [...rotation.values()].some(set => set.size !== 5)) throw Error("Incomplete rotation");

function summarize(rows: Row[]) {
  const sum = (key: Exclude<keyof Row, "profile" | "plan" | "treatment">) => rows.reduce((s,r) => s + r[key],0);
  const round = (v: number) => +v.toFixed(2);
  const attacks = sum("attacks");
  return {
    entries: rows.length, attacks, winPct: round(100*sum("wins")/attacks), xpPerAttack: round(sum("xp")/attacks),
    lowerPct: round(100*sum("lower")/attacks), higherPct: round(100*sum("higher")/attacks),
    repeatPct: round(100*sum("known")/attacks), level: round(sum("level")/rows.length),
    rank: round(sum("rank")/rows.length), top10: rows.filter(r => r.rank <= 10).length,
    titles: rows.filter(r => r.rank === 1).length,
  };
}
const all = worlds.flatMap(w => w.rows);
const summary = profiles.map(profile => {
  const group = all.filter(r => r.profile === profile);
  for (const treatment of new Set(group.map(r => r.treatment))) {
    if (group.filter(r => r.treatment === treatment).length !== group.length/5) throw Error("Unbalanced care");
  }
  const ahead = worlds.filter(w => {
    const score = (p: Profile) => w.rows.reduce((s,r) => s+(r.profile === p ? r.rank : 0),0);
    return score(profile) < score("neutral");
  }).length;
  return {profile,...summarize(group), seasonsAheadOfNeutral: ahead};
});
const byPlan = [...new Set(all.map(r => r.plan))].sort().map(plan => ({
  plan, meanRank: profiles.map(p => summarize(all.filter(r => r.plan === plan && r.profile === p)).rank),
}));
console.log(JSON.stringify({seasons: worlds.length, summary, byPlan},null,2));
