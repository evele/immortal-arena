type Row = {
  plan: string; race: number; start: number; level: number; bought: boolean; gold: number;
  salaryGold: number; battleGold: number; day4: number; day30: number; hammer: boolean; rosterCost: number;
};
type World = { percent: number; seed: number; batch: number; rows: Row[] };
const worlds: World[] = (await Bun.stdin.text()).trim().split("\n").map(line => JSON.parse(line));
const market = await Bun.file("docs/items-and-equipment.md").text();
function price(name: string) {
  const value = Number(market.split("## Source Item Catalog")[1]?.split("\n")
    .find(line => line.startsWith("| " + name + " |"))?.split("|")[5]);
  if (!Number.isSafeInteger(value) || value <= 0) throw new Error("Invalid price for " + name);
  return value;
}
const lateKit = price("Mithril Plate") + price("Mjollir");
const firstKit = price("Hammer") + price("Cloth Vest");
function summarize(rows: Row[]) {
  const mean = (fn: (r: Row) => number) => +(rows.reduce((s,r) => s + fn(r), 0) / rows.length).toFixed(2);
  const pct = (fn: (r: Row) => boolean) => mean(r => fn(r) ? 100 : 0);
  const median = (key: "day4" | "day30" | "gold") => {
    const values = rows.map(r => r[key]).sort((a,b) => a-b);
    return (values[Math.floor(values.length / 2)]! + values[Math.floor((values.length - 1) / 2)]!) / 2;
  };
  return { n: rows.length, hammerDay4Pct: pct(r => r.hammer), firstKitDay4Pct: pct(r => r.day4 >= firstKit),
    medianDay4: median("day4"), medianDay30: median("day30"), medianFinal: median("gold"),
    meanLevel: mean(r => r.level), berserkerPct: pct(r => r.bought), lateKitCashPct: pct(r => r.gold >= lateKit),
    meanSalary: mean(r => r.salaryGold), meanPvp: mean(r => r.battleGold), meanWarriorSpend: mean(r => r.rosterCost) };
}
const report = [40,50,60].map(percent => {
  const sample = worlds.filter(w => w.percent === percent);
  const keys = new Set(sample.map(w => w.seed + "/" + w.batch));
  if (!keys.size || keys.size !== sample.length || sample.some(w => w.rows.length !== 100) ||
      worlds.some(w => !keys.has(w.seed + "/" + w.batch))) throw new Error("Expected matching complete worlds");
  const rows = sample.flatMap(w => w.rows);
  const byPlan = Object.fromEntries([...new Set(rows.map(r => r.plan))].sort()
    .map(plan => [plan, summarize(rows.filter(r => r.plan === plan))]));
  return { percent, all: summarize(rows), byPlan, human: summarize(rows.filter(r => r.race === 0)) };
});
console.log(JSON.stringify({ firstKit, lateKit, report }, null, 2));
