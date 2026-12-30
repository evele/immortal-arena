import { assignCare, carePolicies, type Care } from "./care-assignment.ts";
import { healingMetrics, healingRotation } from "./report-healing.ts";
import { expandedPlans } from "./simulate-season.ts";

type Entry = Parameters<typeof healingMetrics>[0][number] & { id: number; treatment: Care };
export type World = { seed: number; batch: number; rotation: number; shift: number; rows: Entry[] };

export function competingReport(worlds: World[], seeds: 2 | 6 = 6) {
  const population = worlds[0]?.rows.length ?? 100;
  if (population !== 100 && population !== 200 && population !== 400) throw new Error("Unexpected population");
  const keys = new Set<string>();
  const paired = new Map<string, Map<Care, Entry>>();
  for (const {seed, batch, rotation, shift, rows} of worlds) {
    const key = [seed, batch, shift].join("/");
    if (keys.has(key) || !Number.isInteger(seed) || seed < 1001 || seed > 1000 + seeds ||
        ![0, 5, 10].includes(batch) || rotation !== healingRotation(seed, batch) ||
        !carePolicies[shift] || rows.length !== population || new Set(rows.map(r => r.id)).size !== population)
      throw new Error("Invalid competing season " + key);
    keys.add(key);
    const expected = assignCare(seed, batch, shift, population);
    for (const row of rows) {
      if (!expected[row.id] || row.treatment !== expected[row.id]) throw new Error("Invalid treatment");
      const id = [seed, batch, row.id].join("/");
      const group = paired.get(id) ?? new Map<Care, Entry>();
      const first = group.values().next().value;
      if (first && (first.plan !== row.plan || first.race !== row.race ||
          first.policy !== row.policy || first.start !== row.start)) throw new Error("Unmatched lord " + id);
      group.set(row.treatment, row);
      paired.set(id, group);
    }
  }
  if (keys.size !== seeds * 3 * carePolicies.length) throw new Error("Incomplete competing study");
  const groups = [...paired.values()];
  return carePolicies.map(treatment => {
    const rows = groups.map(group => group.get(treatment)!);
    const standings = Object.keys(expandedPlans).map(plan =>
      ({ plan, ...healingMetrics(rows.filter(r => r.plan === plan)) })).sort((a,b) => a.rank - b.rank);
    const comparisons = carePolicies.filter(other => other !== treatment).map(other => {
      const differences = groups.map(group => group.get(treatment)!.xp - group.get(other)!.xp);
      return { other, higherXp: differences.filter(d => d > 0).length, equalXp: differences.filter(d => d === 0).length };
    });
    const bottom10 = rows.filter(r => r.rank > population - 10).length;
    return { treatment, ...healingMetrics(rows), bottom10, comparisons, standings };
  });
}

if (import.meta.main) {
  console.log(JSON.stringify(competingReport(JSON.parse(await Bun.stdin.text())), null, 2));
}
