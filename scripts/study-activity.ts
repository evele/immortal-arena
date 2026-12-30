import { useTrainingEquipment } from "./warrior-progression.ts";
import { run, type World } from "./study-recovery-stages.ts";
import { readMarket } from "./equipment.ts";
import { plans } from "./simulate-season.ts";

const normal = { peakHour: 12, sigmaHours: 4 };
const prices = process.argv.includes("--prices");
const logins = process.argv.includes("--logins");
const payout = process.argv.includes("--training-gold");
const caps = process.argv.includes("--caps");
const restore = process.argv.includes("--restore");
const xpOnly = process.argv.includes("--xp-only");
const adaptive = caps || restore || xpOnly;
const limits = [50,25,75,100,null];
const profiles = [
  { visits: 1, care: "full" }, { visits: 3, care: "full" },
  { visits: 3, care: "revive" }, { visits: 3, care: "saver" },
] as const;
const seeds = [1001,1002,1003];
const cases = xpOnly ? [2,3,4,5,10,20].flatMap(trainingGoldPercent => seeds.map(seed =>
  ({ seed, activity: { ...normal, visits: 3 as const }, rate: 2 as const, trainingGoldPercent })))
  : restore ? ([[4,4],[2,2],[2,4]] as const).flatMap(([rate, reference]) => seeds.map(seed =>
  ({ seed, activity: { ...normal, visits: 3 as const }, rate, reference, trainingGoldPercent: 20, cap: 50 })))
  : caps ? limits.flatMap(cap => seeds.map(seed =>
  ({ seed, activity: { ...normal, visits: 3 as const }, rate: 4 as const, trainingGoldPercent: 20, cap })))
  : payout ? seeds.flatMap(seed => [0,20].map(trainingGoldPercent =>
  ({ seed, activity: { ...normal, visits: 3 as const }, rate: 4 as const, trainingGoldPercent })))
  : logins ? profiles.map(({visits}) => ({ seed: 1001, activity: { ...normal, visits }, rate: 4 as const }))
  : prices
  ? seeds.flatMap(seed => ([null,2,4,8,16] as const).map(rate => ({ seed, activity: normal, rate })))
  : seeds.flatMap(seed => [undefined, normal].map(activity => ({ seed, activity, rate: 4 as const })));

function summarize(rows: World["rows"]) {
  type Row = World["rows"][number];
  const sum = (f: (r: Row) => number) => rows.reduce((s,r) => s + f(r),0);
  const mean = (f: (r: Row) => number) => +(sum(f)/rows.length).toFixed(2);
  const fights = sum(r => r.wins + r.draws + r.losses);
  const wounded = sum(r => r.vsWounded!);
  return { fights, wounded, woundedPct: +(100*wounded/fights).toFixed(2),
    titles: rows.filter(r => r.rank === 1).length, buyers: rows.filter(r => r.bought).length,
    salary: mean(r => r.salary), rewards: mean(r => r.rewards),
    sessions: mean(r => r.sessions), missedTraining: mean(r => r.missedTraining!),
    expired: mean(r => r.expired), short: mean(r => r.short!),
    logins: [0,1,2].map(i => sum(r => r.logins![i]!)),
    retryAttacks: sum(r => r.retryAttacks!), retryTraining: sum(r => r.retryTraining!),
    rank: mean(r => r.rank), top10: rows.filter(r => r.rank <= 10).length,
    trainingGold: mean(r => r.trainingGold!), pvpGold: mean(r => r.pvpGold!),
    trainingIncome: mean(r => r.trainingIncome), trainingWins: sum(r => r.trainingWins),
    profitable: rows.filter(r => r.trainingIncome > r.trainingGold!).length,
    coversRevival: sum(r => r.coversRevival), trainingFalls: sum(r => r.trainingFalls),
    revivalQuotes: sum(r => r.revivalQuotes),
    net: mean(r => r.salary + r.rewards + r.trainingIncome - r.trainingGold! - r.pvpGold!),
    deferredAtReset: mean(r => r.afterReset!), level: mean(r => r.level) };
}

if (process.argv[2] === "--worker") {
  const setting = cases[Number(process.argv[3])]!;
  const { seed, activity, rate } = setting;
  const percent = "trainingGoldPercent" in setting ? Number(setting.trainingGoldPercent) : 0;
  const cap = "cap" in setting && setting.cap !== null ? Number(setting.cap) : undefined;
  const care = logins ? profiles[Number(process.argv[3])]!.care : undefined;
  const reference = "reference" in setting ? setting.reference : rate ?? 4;
  const market = readMarket(await Bun.file("docs/items-and-equipment.md").text());
  const { rows, startingGold } = run({ stage: rate ? "E" : "D", armed: useTrainingEquipment(process.argv), batch: 0, rotation: 0, seed }, market, activity, rate ?? 4, care, percent, adaptive, cap, reference);
  console.log(JSON.stringify({ seed, startingGold, activity: activity ?? "firstHour", hpPerGold: rate, care, trainingGoldPercent: percent,
    adaptiveTrainer: adaptive, revivalCapPercent: cap ?? null, capReferenceHpPerGold: cap === undefined ? null : reference,
    champions: rows.filter(r => r.rank === 1).map(({id,plan,xp}) => ({id,plan,xp})),
    all: summarize(rows), ...Object.fromEntries(Object.keys(plans).map(plan =>
      [plan, summarize(rows.filter(r => r.plan === plan))])) }));
} else {
  const results = new Array(cases.length);
  let next = 0, completed = 0;
  async function worker() {
    while (next < cases.length) {
      const i = next++;
      const child = Bun.spawn([process.execPath, import.meta.path, "--worker", String(i), ...process.argv.slice(2)], { stdout: "pipe", stderr: "inherit" });
      const text = await new Response(child.stdout).text();
      if (await child.exited) throw new Error(`Failed activity case ${i}`);
      const { seed, activity, rate } = cases[i]!;
      results[i] = JSON.parse(text);
      console.error(`${++completed}/${cases.length} · ${seed} · ${activity ? "normal" : "first hour"} · ${rate ?? "wait"} · ${results[i].trainingGoldPercent}% XP · cap ${results[i].revivalCapPercent ?? "none"}`);
    }
  }
  await Promise.all(Array.from({ length: 6 }, worker));
  console.log(JSON.stringify(results, null, 2));
}
