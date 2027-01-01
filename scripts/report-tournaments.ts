// Summarize JSONL from study-tournaments, checking payout and combat totals.
export {};
type Totals = { entries: number; warriors: number; wins: number; paid: number; gold: number };
type Row = {
  day: number; bracket: string; protect: boolean; repeats: number; unresolved: number;
  lords: number; warriors: number; payees: number; multiple: number; pool: number;
  paid: number; champions: number; mostWins: number; actions: number;
  groups: Record<string, Totals>; byRace: Record<string, { wins: number; received: number }>;
};
const rows: Row[] = (await Bun.stdin.text()).trim().split("\n").map(line => JSON.parse(line));
console.log("| Day | Field | Protect | Warriors | Paid | Owners paid | Multiple | Champions | Most wins | Unresolved |");
console.log("|---:|:---|:---|---:|---:|---:|---:|---:|---:|---:|");
for (const row of rows) {
  const resolved = row.repeats - row.unresolved;
  for (const size of [true, false]) {
    const groups = Object.entries(row.groups).filter(([key]) => /^\d/.test(key) === size);
    const sum = (key: keyof Totals) => groups.reduce((n, [, g]) => n + g[key], 0);
    if (sum("entries") !== row.lords || sum("warriors") !== row.warriors ||
        sum("wins") !== resolved || sum("gold") !== row.pool * resolved ||
        sum("paid") > row.paid * resolved) throw new Error(`Invalid payouts on day ${row.day}`);
  }
  const races = Object.values(row.byRace);
  if (races.reduce((n, r) => n + r.received, 0) !== row.actions ||
      races.reduce((n, r) => n + r.wins, 0) !== resolved) throw new Error(`Invalid race totals on day ${row.day}`);
  const mean = (n: number) => resolved ? (n / resolved).toFixed(1) : "–";
  console.log(`| ${[row.day, row.bracket, row.protect ? "yes" : "no", row.warriors, row.paid,
    mean(row.payees), mean(row.multiple), row.champions, row.mostWins, row.unresolved].join(" | ")} |`);
}
