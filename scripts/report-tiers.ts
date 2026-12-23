type Entry = { variant: string; seed: number; batch: number; plan: string; level: number;
  best: { id: string; level: number; trainingXP: number; pvpXP: number } };
const rows: Entry[] = (await Bun.stdin.text()).trim().split("\n").map(line => JSON.parse(line));
const report = [];
for (const variant of ["tiers", "keep", "zero"]) {
  const sample = rows.filter(row => row.variant === variant);
  for (const plan of ["attacks", "salary", "army", "training", "balanced"]) {
    const group = sample.filter(row => row.plan === plan);
    const levels = group.map(row => row.best.level).sort((a,b) => a-b);
    if (!levels.length) throw new Error("Missing sample for " + variant + " " + plan);
    const xp = group.reduce((sum, r) => sum + r.best.trainingXP + r.best.pvpXP, 0);
    const pvp = group.reduce((sum, r) => sum + r.best.pvpXP, 0);
    const count = (level: number) => levels.filter(n => n >= level).length;
    report.push({ variant, plan, lords: levels.length,
      bestPvpSharePct: xp ? Number((100 * pvp / xp).toFixed(2)) : 0,
      medianBest: levels[Math.floor(levels.length / 2)], max: levels.at(-1),
      at50: count(50), at75: count(75), at100: count(100),
      berserkers100: group.filter(r => r.best.level >= 100 && r.best.id === "dwarf-berserker").length });
  }
}
console.log(JSON.stringify(report, null, 2));
