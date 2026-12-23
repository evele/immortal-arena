import { policies, type Policy } from "./equipment.ts";
type Row = {
  policy: Policy; id: number; start: number; plan: string; level: number; army: number; bought: boolean;
  attacks: number; wins: number; draws: number; cash: number; paid: number; equipped: number;
  proceeds: number; sold: number; idle: number; changes: number; lost: number; retained: number; training: number; pvp: number; best: number;
};
type World = { revised?: boolean; fillFirst?: boolean; seed: number; batch: number; armed: boolean; rotation: number; rows: Row[] };
const data: World[] = (await Bun.stdin.text()).trim().split("\n").map(line => JSON.parse(line));
const revised = data[0]!.revised ?? false;
if (data.some(w => (w.revised ?? false) !== revised)) throw new Error("Mixed rule versions");
const fillFirst = data[0]!.fillFirst ?? false;
if (data.some(w => (w.fillFirst ?? false) !== fillFirst)) throw new Error("Mixed purchasing rules");
const pairs = [...new Set(data.map(w => w.seed + "/" + w.batch))];
for (const pair of pairs) {
  for (const armed of [false, true]) {
    const worlds = data.filter(w => w.seed + "/" + w.batch === pair && w.armed === armed);
    if (worlds.length !== 3 || worlds.some(w => w.rows.length !== 100)) throw new Error("Incomplete rotation");
    for (let i = 0; i < 100; i++) {
      const rows = worlds.map(w => w.rows[i]!);
      if (rows.some(r => r.id !== i || r.plan !== rows[0]!.plan || r.start !== rows[0]!.start)
          || new Set(rows.map(r => r.policy)).size !== 3) throw new Error("Unmatched policies");
    }
  }
}
function summarize(rows: Row[]) {
  const sum = (fn: (r: Row) => number) => rows.reduce((n,r) => n + fn(r), 0);
  const round = (n: number) => +n.toFixed(2);
  const mean = (fn: (r: Row) => number) => round(sum(fn)/rows.length);
  const attempts = sum(r => r.attacks);
  return { n: rows.length, lord: mean(r => r.level), army: mean(r => r.army),
    winPct: round(100 * sum(r => r.wins)/attempts), drawPct: round(100 * sum(r => r.draws)/attempts),
    berserkerPct: mean(r => r.bought ? 100 : 0), best: mean(r => r.best),
    best100: sum(r => Number(r.best >= 100)), max: Math.max(...rows.map(r => r.best)),
    replacements: mean(r => r.changes), retainedPct: round(100 * sum(r => r.retained)/sum(r => r.retained+r.lost)),
    trainingXP: mean(r => r.training), pvpXP: mean(r => r.pvp), equipmentSpend: mean(r => r.paid),
    ...(revised ? { meanItemsSold: mean(r => r.sold), meanResaleGold: mean(r => r.proceeds),
      meanNetGearSpend: mean(r => r.paid - r.proceeds), lordWith100Pct: mean(r => r.best >= 100 ? 100 : 0) } : {}),
    equipped: mean(r => r.equipped), unused: mean(r => r.idle), cash: mean(r => r.cash) };
}
const results = [];
for (const armed of [false,true]) {
  for (const policy of policies) {
    const rows = data.filter(w => w.armed === armed).flatMap(w => w.rows).filter(r => r.policy === policy);
    const byPlan = Object.fromEntries([...new Set(rows.map(r => r.plan))].sort()
      .map(plan => [plan, summarize(rows.filter(r => r.plan === plan))]));
    results.push({ fillFirst, armed, policy, all: summarize(rows), byPlan });
  }
}
const byTraining = [false,true].map(armed => {
  const rows = data.filter(w => w.armed === armed).flatMap(w => w.rows);
  const plans = [...new Set(rows.map(r => r.plan))].sort();
  return { armed, all: summarize(rows), byPlan: Object.fromEntries(plans.map(plan =>
    [plan, summarize(rows.filter(r => r.plan === plan))])) };
});
console.log(JSON.stringify(revised ? { byTraining, byPurchase: results } : results, null, 2));
