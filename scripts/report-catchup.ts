type Tally = { wins: number; draws: number; veteranLevel: number; recruitLevel: number };
type Cell = { veteran: string; recruit: string; daily: Tally[] };
type Scenario = { race: string; armed: boolean; cells: Cell[] };
type Study = { runs: number; sessions: number; fixed: boolean; rich: boolean; scenarios: Scenario[] };
const studies: Study[] = (await Bun.stdin.text()).trim().split("\n").map(line => JSON.parse(line));
const results = [];
for (const { runs, sessions, fixed, rich, scenarios } of studies) {
  for (const armed of [false, true]) {
    const selected = scenarios.filter(s => s.armed === armed);
    const all = selected.flatMap(s => s.cells);
    if (selected.length !== 5 || all.length !== 125) throw new Error("Incomplete matchups");
    const names = [...new Set(all.map(c => c.recruit))];
    const pct = (n: number) => +(100*n).toFixed(2);
    function summarize(cells: Cell[]) {
      const duels = cells.length * runs * 2;
      const days = cells[0]!.daily.map((_, day) => {
        const total = (key: keyof Tally) => cells.reduce((sum, c) => sum + c.daily[day]![key], 0);
        const wins = total("wins"), draws = total("draws");
        return { day, recruitPct: pct(wins / duels), drawsPct: pct(draws / duels),
          veteranPct: pct((duels - wins - draws) / duels),
          recruitLevel: +(2*total("recruitLevel")/duels).toFixed(2),
          veteranLevel: +(2*total("veteranLevel")/duels).toFixed(2) };
      });
      const start = days.find(d => d.day <= 13 && days.slice(d.day).every(x => x.recruitPct >= 55));
      return { duelsPerDay: duels, sustainedFrom: start?.day ?? null, days };
    }
    const even = all.filter(c => c.recruit === "balanced" && c.veteran === "balanced");
    const plans = names.map(name => {
      const vsAll = summarize(all.filter(c => c.recruit === name));
      return { name, sustainedFrom: vsAll.sustainedFrom, day15: vsAll.days[15] };
    });
    const races = selected.map(s => {
      const data = summarize(s.cells);
      return { name: s.race, sustainedFrom: data.sustainedFrom, day15: data.days[15] };
    });
    results.push({ sessions, fixed, rich, armed, all: summarize(all), balancedPair: summarize(even), plans, races });
  }
}
console.log(JSON.stringify(results, null, 2));
