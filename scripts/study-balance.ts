import { healthyReplay } from "./healthy-replay.ts";
import { profiles, targeting } from "./rival-choice.ts";
import { useTrainingEquipment } from "./warrior-progression.ts";
import { DEFAULT_LORD_CURVE, winCurves, type WinCurve } from "./simulate-population.ts";
import { assignCare, carePolicies } from "./care-assignment.ts";
import { treatments, healingRotation } from "./report-healing.ts";
import { readMarket } from "./equipment.ts";
import { expandedPlans, season } from "./simulate-season.ts";
import { championshipRanks, pvpRecord } from "../src/standings.ts";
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
const competing = process.argv.includes("--competing");
const armed = useTrainingEquipment(process.argv);
if (process.argv.includes("--12h") && process.argv.includes("--24h")) throw new Error("Choose one reset interval");
const halfDay = !process.argv.includes("--24h");
const pilot = process.argv.includes("--pilot");
if (pilot && !competing) throw new Error("Use --competing for reset trials");
const requestedCurve = process.argv.includes("--logarithmic") ? "logarithmic"
  : process.argv.find(arg => arg.startsWith("--curve="))?.slice(8) ?? DEFAULT_LORD_CURVE;
if (requestedCurve !== "fixed" && !Object.hasOwn(winCurves, requestedCurve))
  throw new Error("Unknown lord progression curve");
// Historical fixed-control rows omit curve metadata.
const curve = requestedCurve === "fixed" ? undefined : requestedCurve as WinCurve;
const size = process.argv.find(arg => arg.startsWith("--population="))?.split("=")[1] ?? "100";
const population = Number(size);
if (population !== 10 && population !== 20 && population !== 30 && population !== 50 &&
    population !== 100 && population !== 200 && population !== 400)
  throw new Error("Expected 10, 20, 30, 50, 100, 200 or 400 lords");
if (population !== 100 && !competing) throw new Error("Use custom populations with --competing");
const healing = competing || process.argv.includes("--healing");
const randomShopping = healing || process.argv.includes("--random-shopping");
const validate = healing || process.argv.includes("--validate");
if (validate && (rates || selected)) throw new Error("Do not combine validation or healing with rates or bonuses");
const baseline = validate
  ? Array.from({ length: 6 }, (_, i) => 1001 + i).flatMap(seed =>
    ([0, 5, 10] as const).flatMap(batch => [0, 1, 2].map(rotation =>
      ({ variant: "purchase" as const, special: undefined, seed, batch, rotation }))))
  // Preserve the pilot counter-rotation for the rates and bonus studies.
  : scenarios.flatMap(s => [1001,1002,1003].map(seed =>
    ({ ...s, seed, batch: 0 as const, rotation: (2 * (seed - 1001)) % 3 })));

// Balance each arrival schedule across all rotations twice per treatment.
const matched = baseline.filter(w => (!pilot || w.seed <= 1002) && w.rotation === healingRotation(w.seed, w.batch));
const cases = competing
  ? carePolicies.flatMap((_, shift) => matched.map(w => ({ ...w, shift, care: { policy: "full", hpPerGold: 2 } as const })))
  : healing
  ? treatments.flatMap(care => matched.map(w => ({ ...w, care, shift: undefined })))
  : baseline.map(w => ({ ...w, care: undefined, shift: undefined }));

async function run(index: number) {
  const { variant, seed, special, batch, rotation, care, shift } = cases[index]!;
  const byLord = shift === undefined ? undefined : assignCare(seed, batch, shift, population);
  const market = readMarket(await Bun.file("docs/items-and-equipment.md").text());
  // Full blocks have all five care policies per investment plan. Rotate twice
  // as fast as care so every lord tries each targeting profile once.
  const choices = process.argv.includes("--targeting") && byLord && shift !== undefined
    ? byLord.map((care, id) => targeting(profiles[(carePolicies.indexOf(care) + shift + Math.floor(id / 100)) % 5]!))
    : undefined;
  const replay = process.argv.includes("--healthy-replay") ? healthyReplay() : undefined;
  const rows = season(batch, seed, curve ?? 10, false, false, {
    focus: true, stat: "balanced", adaptiveTrainer: true, trainingGoldPercent: 20,
    ...variants[variant], ...(special ? { special } : {}),
  }, 50, { market, armed, expanded: true, randomShopping, rotation, fillFirst: true, revised: true },
  { ...(replay ? { replay: replay.record } : {}), resetHours: halfDay ? 12 : 24, fixedSchedule: true, activity: { peakHour: 12, sigmaHours: 4, visits: 3 },
    interval: 15, policy: "full", hpPerGold: 2, ...care, byLord }, population, choices);
  const places = championshipRanks(rows.map(l => ({ xp: l.xp, battles: pvpRecord(l, l.record.defense) })));
  if (population >= 100) for (const { plan } of comparison) {
    const group = rows.filter(r => r.plan === plan);
    const perRace = (plan === "balanced" ? 4 : 1) * population / 100;
    for (let race = 0; race < 5; race++)
      if (group.filter(l => l.race === race).length !== perRace) throw new Error("Unequal starts");
  }
  return { ...(replay ? { healthy: replay.counts } : {}), variant, seed, batch, rotation, shift, curve, armed, ...(halfDay ? { resetHours: 12 } : {}), care: competing ? undefined : care, special: special ?? null, rows: rows.map(l => ({
    ...(choices ? { profile: choices[l.id]!.profile, higher: choices[l.id]!.higher,
      lower: choices[l.id]!.lower, known: choices[l.id]!.known } : {}),
    ...(process.argv.includes("--availability") ? { availability: l.availability } : {}),
    ...(validate ? { race: l.race, policy: l.equipment!.policy, start: l.start, wins: l.wins,
      attacks: l.spent, army: l.army, xp30: l.record.xp30, xp60: l.record.xp60 } : {}),
    ...(halfDay ? { salary: l.economy.salaryGold, emptyWindows: l.recovery!.emptyWindows } : {}),
    ...(byLord ? { treatment: byLord[l.id], draws: l.draws, issued: l.recovery!.issued,
      penalty: l.recovery!.penalty, bonus: l.recovery!.bonus, lowerRewards: l.recovery!.lowerRewards,
      outOfRange: l.recovery!.outOfRange, repeatsOnly: l.recovery!.repeatsOnly, fallenTargets: l.recovery!.fallenTargets } : {}),
    ...(care ? { trainingBank: l.recovery!.trainingBank, trainingIssued: l.recovery!.trainingIssued, unlock: l.unlock, expired: l.lost, bank: l.bank, missedTraining: l.recovery!.missedTraining,
      dead: l.recovery!.dead, noTarget: l.recovery!.noTarget, short: l.recovery!.short,
      trainingBill: l.recovery!.trainingGold, pvpBill: l.recovery!.pvpGold, gold: l.gold } : {}),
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
      const label = competing ? `competing ${result.shift}` : result.care ? `${result.care.policy} ${result.care.hpPerGold} HP/gold`
        : `${result.variant} ${result.special?.stat ?? "base"}`;
      console.error(`${++done}/${cases.length} ${label} ${result.seed}: ${result.rows[0]!.plan}`);
    }
  }
  await Promise.all(Array.from({ length: 6 }, worker));
  if (validate) {
    console.log(JSON.stringify(worlds));
  } else {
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
}
