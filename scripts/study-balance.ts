import { readMarket } from "./equipment.ts";
import { expandedPlans, season } from "./simulate-season.ts";
import { ranks } from "./report-standings.ts";
import { rotations, type Trial } from "./warrior-progression.ts";

const comparison = Object.entries(expandedPlans).map(([plan, order]) => ({ plan, order }));

const variants = {
  purchase12: { trainingGoldPercent: 12 },
  purchase15: { trainingGoldPercent: 15 },
  purchase17: { trainingGoldPercent: 17 },
  purchase: {},
  tiered: { tiered: true },
} satisfies Record<string, Partial<Trial>>;
type Variant = keyof typeof variants;
const selected = process.argv.find(a => a.startsWith("--bonus="))?.split("=")[1] as Variant | undefined;
if (selected && !Object.hasOwn(variants, selected)) throw new Error("Unknown bonus control");
const rates = process.argv.includes("--rates");
const scenarios = selected ? rotations.balanced.map(stat => ({ variant: selected, special: { stat, percent: 10 } }))
  : (Object.keys(variants) as Variant[]).filter(v => rates ? v !== "tiered" : !("trainingGoldPercent" in variants[v]))
    .map(variant => ({ variant, special: undefined }));
const cases = scenarios.flatMap(s => [1001,1002,1003].map(seed => ({ ...s, seed })));

async function run(index: number) {
  const { variant, seed, special } = cases[index]!;
  const market = readMarket(await Bun.file("docs/items-and-equipment.md").text());
  const rows = season(0, seed, 10, false, false, {
    focus: true, stat: "balanced", adaptiveTrainer: true, trainingGoldPercent: 20,
    ...variants[variant], ...(special ? { special } : {}),
  // Plan assignment already shifts by seed. Counter-rotate shopping so the same
  // plan does not get the same excess shopping policies in all three worlds.
  }, 50, { market, armed: true, expanded: true, rotation: (2 * (seed - 1001)) % 3, fillFirst: true, revised: true },
  { fixedSchedule: true, activity: { peakHour: 12, sigmaHours: 4, visits: 3 },
    interval: 15, policy: "full", hpPerGold: 2 });
  const places = ranks(rows.map(l => l.xp));
  for (const { plan } of comparison) {
    const group = rows.filter(r => r.plan === plan);
    const perRace = plan === "balanced" ? 4 : 1;
    for (let race = 0; race < 5; race++)
      if (group.filter(l => l.race === race).length !== perRace) throw new Error("Unequal starts");
  }
  return { variant, seed, special: special ?? null, rows: rows.map(l => ({
    rank: places[l.id]!, id: l.id, plan: l.plan, xp: l.xp, level: l.level, bought: l.bought,
    sessions: l.progression!.sessions, trainingIncome: l.progression!.trainingIncome,
    healing: l.recovery!.trainingGold + l.recovery!.pvpGold, rewards: l.economy.battleGold,
  })).sort((a,b) => a.rank - b.rank) };
}

if (process.argv[2] === "--worker") {
  console.log(JSON.stringify(await run(Number(process.argv[3]))));
} else {
  type Result = Awaited<ReturnType<typeof run>>;
  const worlds: Result[] = [];
  let next = 0, done = 0;
  async function worker() {
    while (next < cases.length) {
      const i = next++;
      const child = Bun.spawn([process.execPath, import.meta.path, "--worker", String(i), ...process.argv.slice(2)],
        { stdout: "pipe", stderr: "inherit" });
      const text = await new Response(child.stdout).text();
      if (await child.exited) throw new Error(`Failed case ${i}`);
      const result: Result = JSON.parse(text);
      worlds[i] = result;
      console.error(`${++done}/${cases.length} ${result.variant} ${result.special?.stat ?? "base"} ${result.seed}: ${result.rows[0]!.plan}`);
    }
  }
  await Promise.all(Array.from({ length: 6 }, worker));
  const summary = scenarios.map(({variant, special}) => {
    const group = worlds.filter(w => w.variant === variant && w.special?.stat === special?.stat);
    const standings = comparison.map(({plan,order}) => {
      const rows = group.flatMap(w => w.rows.filter(l => l.plan === plan));
      const mean = (key: "rank" | "sessions" | "trainingIncome" | "healing" | "rewards") =>
        +(rows.reduce((s,l) => s + l[key], 0) / rows.length).toFixed(2);
      const top10 = rows.filter(l => l.rank <= 10).length;
      return { plan, order, entries: rows.length, rank: mean("rank"), titles: rows.filter(l => l.rank === 1).length,
        top10, top10Pct: +(100 * top10 / rows.length).toFixed(2), buyers: rows.filter(l => l.bought).length,
        sessions: mean("sessions"), trainingIncome: mean("trainingIncome"), healing: mean("healing"), rewards: mean("rewards") };
    }).sort((a,b) => a.rank-b.rank);
    return { variant, special: special ?? null, standings,
      seasons: group.map(w => ({ seed: w.seed, top10: w.rows.filter(r => r.rank <= 10) })) };
  });
  console.log(JSON.stringify(summary,null,2));
}
