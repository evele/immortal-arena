import { metrics } from "./report-balance.ts";
import { expandedPlans } from "./simulate-season.ts";

export const treatments = [
  ...([2, 4] as const).flatMap(hpPerGold =>
    (["full", "mixed", "revive", "saver"] as const).map(policy => ({ policy, hpPerGold }))),
  { policy: "wait", hpPerGold: 2 } as const,
  { policy: "full", hpPerGold: 3 } as const,
  { policy: "mixed", hpPerGold: 3 } as const,
];

export function healingRotation(seed: number, batch: number) {
  return (seed - 1001 + batch / 5) % 3;
}

type Entry = Parameters<typeof metrics>[0][number] & {
  unlock: number; bought: number; level: number; gold: number; trainingBill: number; pvpBill: number;
  trainingBank?: number; trainingIssued?: number; missedTraining: number; expired: number; bank: number; short: number; dead: number; noTarget: number;
};
type World = {
  seed: number; batch: number; rotation: number; care: typeof treatments[number]; rows: Entry[];
};
const round = (n: number) => +n.toFixed(2);

export function healingMetrics(rows: Entry[]) {
  const base = metrics(rows);
  const mean = (key: Exclude<keyof Entry, "plan" | "policy">) =>
    round(rows.reduce((sum, row) => sum + (row[key] ?? 0), 0) / rows.length);
  const buyers = rows.filter(r => r.bought);
  const missed = rows.reduce((sum, r) => sum + r.missedTraining, 0);
  const allowance = rows.reduce((sum, r) => sum + r.sessions + (r.trainingBank ?? 0), missed);
  return {
    ...base, level: mean("level"), unlocked: rows.filter(r => r.unlock).length, buyers: buyers.length,
    purchaseDay: buyers.length ? round(buyers.reduce((sum,r) => sum + r.bought, 0) / buyers.length) : null,
    trainingBill: mean("trainingBill"), pvpBill: mean("pvpBill"), gold: mean("gold"),
    trainingBank: mean("trainingBank"), missedTraining: mean("missedTraining"), missedPct: allowance ? +(100 * missed / allowance).toFixed(4) : null,
    expired: mean("expired"), bank: mean("bank"), short: mean("short"),
    dead: mean("dead"), noTarget: mean("noTarget"),
  };
}

export function healingReport(worlds: World[]) {
  if (worlds.length !== treatments.length * 18) throw new Error("Incomplete healing study");
  return treatments.map(({ policy, hpPerGold }) => {
    const matched = worlds.filter(w => w.care.policy === policy && w.care.hpPerGold === hpPerGold);
    const keys = new Set(matched.map(w => [w.seed, w.batch, w.rotation].join("/")));
    if (matched.length !== 18 || keys.size !== 18 || matched.some(w =>
      w.rows.length !== 100 || !Number.isInteger(w.seed) || w.seed < 1001 || w.seed > 1006 ||
      ![0, 5, 10].includes(w.batch) || w.rotation !== healingRotation(w.seed, w.batch)))
      throw new Error(`Unmatched seasons for ${policy} at ${hpPerGold} HP/gold`);
    const rows = matched.flatMap(w => w.rows);
    const standings = Object.keys(expandedPlans).map(plan =>
      ({ plan, ...healingMetrics(rows.filter(r => r.plan === plan)) })).sort((a,b) => a.rank - b.rank);
    const seasons = matched.map(({seed, batch, rotation, rows}) => {
      const { xp, buyers, healing, expired, missedPct } = healingMetrics(rows);
      return { seed, batch, rotation, xp, buyers, healing, expired, missedPct };
    });
    return { policy, hpPerGold, ...healingMetrics(rows), standings, seasons };
  });
}

if (import.meta.main) {
  console.log(JSON.stringify(healingReport(JSON.parse(await Bun.stdin.text())), null, 2));
}
