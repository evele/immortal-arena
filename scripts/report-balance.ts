import { policies } from "./equipment.ts";
import { expandedPlans, races } from "./simulate-season.ts";

type Entry = {
  plan: string; race: number; policy: string; start: number; rank: number;
  wins: number; attacks: number; sessions: number; army: number;
  xp30: number; xp60: number; xp: number; trainingIncome: number; healing: number; rewards: number;
};
type World = { seed: number; batch: number; rotation: number; rows: Entry[] };
const round = (n: number) => +n.toFixed(2);

export function metrics(rows: Entry[]) {
  const entries = rows.length;
  if (!entries) throw new Error("Empty balance group");
  const mean = (key: Exclude<keyof Entry, "plan" | "policy">) =>
    round(rows.reduce((sum, r) => sum + r[key], 0) / entries);
  const titles = rows.filter(r => r.rank === 1).length;
  const top10 = rows.filter(r => r.rank <= 10).length;
  return {
    entries, titles, titlePct: round(100 * titles / entries), top10, top10Pct: round(100 * top10 / entries),
    rank: mean("rank"), attacks: mean("attacks"), wins: mean("wins"), army: mean("army"),
    sessions: mean("sessions"), xp30: mean("xp30"), xp60: mean("xp60"), xp: mean("xp"),
    trainingIncome: mean("trainingIncome"), rewards: mean("rewards"), healing: mean("healing"),
  };
}

export function validationReport(worlds: World[]) {
  const all = worlds.flatMap(w => w.rows);
  const standings = Object.keys(expandedPlans).map(plan =>
    ({ plan, ...metrics(all.filter(r => r.plan === plan)) })).sort((a,b) => a.rank - b.rank);
  const focus = ["balanced", "training-army", "training-attacks"].map(plan => {
    const rows = all.filter(r => r.plan === plan);
    const split = (subset: World[]) => metrics(subset.flatMap(w => w.rows.filter(r => r.plan === plan)));
    const byRaceAndPolicy = races.flatMap((race, i) => policies.map(policy => {
      const group = rows.filter(r => r.race === i && r.policy === policy);
      if (group.length * races.length * policies.length !== rows.length) throw new Error("Unequal shopping rotation");
      return { race, policy, ...metrics(group) };
    }));
    const simultaneous = worlds.filter(w => w.batch === 0).flatMap(w => w.rows.filter(r =>
      r.plan === plan && r.policy === "recruits"));
    return { plan, byRaceAndPolicy,
      dayOneRecruits: races.map((race, i) => ({ race, ...metrics(simultaneous.filter(r => r.race === i)) })),
      byPolicy: policies.map(policy => ({ policy, ...metrics(rows.filter(r => r.policy === policy)) })),
      bySchedule: [0, 5, 10].map(batch => ({ batch, ...split(worlds.filter(w => w.batch === batch)) })),
      bySeed: [...new Set(worlds.map(w => w.seed))].map(seed => ({ seed, ...split(worlds.filter(w => w.seed === seed)) })),
      freshSeeds: split(worlds.filter(w => w.seed > 1003)),
    };
  });
  const champions = worlds.flatMap(({ seed, batch, rotation, rows }) => rows.filter(r => r.rank === 1)
    .map(({ plan, race, policy, start, xp }) => ({ seed, batch, rotation, plan, race: races[race], policy, start, xp })));
  return { seasons: worlds.length, standings, focus, champions };
}

if (import.meta.main) {
  const worlds: World[] = JSON.parse(await Bun.stdin.text());
  if (worlds.length !== 54 || worlds.some(w => w.rows.length !== 100) ||
      new Set(worlds.map(w => [w.seed, w.batch, w.rotation].join("/"))).size !== 54)
    throw new Error("Expected 54 distinct seasons of 100 lords");
  console.log(JSON.stringify(validationReport(worlds), null, 2));
}
