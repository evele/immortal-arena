import { attackReport, type Season } from "./report-attack-budget.ts";

type TrialRow = Season["rows"][number] & { emptyWindows?: number; salary?: number };
type Trial = Omit<Season, "rows"> & { rows: TrialRow[] };

function summarize(worlds: Trial[]) {
  const result = attackReport(worlds, 2);
  const entries = worlds.flatMap(w => w.rows);
  const champions = entries.filter(r => r.rank === 1);
  const buyers = entries.filter(r => r.bought);
  const mean = (rows: TrialRow[], fn: (r: TrialRow) => number) =>
    +(rows.reduce((s,r) => s + fn(r), 0) / rows.length).toFixed(2);
  const missed = entries.reduce((s,r) => s + r.missedTraining, 0);
  const issued = entries.reduce((s,r) => s + r.sessions + (r.trainingBank ?? 0), missed);
  return {
    curve: result.curve ?? "fixed", resetHours: result.resetHours ?? 24,
    seasons: result.seasons, maxLevel: result.maxLevel, overall: result.overall, champions: result.champions,
    sessions: mean(entries, r => r.sessions), trainingBank: mean(entries, r => r.trainingBank ?? 0),
    missedPct: +(100 * missed / issued).toFixed(2),
    emptyWindows: mean(entries, r => r.emptyWindows ?? 0),
    salary: worlds[0]!.resetHours === 12 ? mean(entries, r => r.salary!) : undefined,
    pvpGold: mean(entries, r => r.rewards), trainingGold: mean(entries, r => r.trainingIncome),
    healing: mean(entries, r => r.healing), gold: mean(entries, r => r.gold),
    purchaseDay: buyers.length ? mean(buyers, r => r.bought) : null,
    titles: Object.fromEntries([...new Set(champions.map(r => r.plan))].map(plan =>
      [plan, champions.filter(r => r.plan === plan).length])),
    bySchedule: result.bySchedule,
    byPolicy: result.byPolicy.map(p => ({ treatment: p.treatment, titles: p.titles, rank: p.rank,
      topDecile: p.topDecile, level: p.level, buyers: p.buyers, expired: p.expired })),
  };
}

export function resetComparison(control: Trial[], trial: Trial[]) {
  const baseline = control.filter(w => w.seed <= 1002);
  const key = (w: Trial) => [w.seed, w.batch, w.rotation, w.shift].join("/");
  const originals = new Map(baseline.map(w => [key(w),w]));
  for (const w of trial) {
    const old = originals.get(key(w));
    if (!old || old.curve !== w.curve || (old.resetHours ?? 24) !== 24 || w.resetHours !== 12 ||
        w.rows.length !== old.rows.length) throw new Error("Unmatched reset trial");
    const starts = new Map(old.rows.map(r => [r.id,r]));
    for (const r of w.rows) {
      const prior = starts.get(r.id);
      if (!prior || prior.plan !== r.plan || prior.race !== r.race || prior.policy !== r.policy ||
          prior.treatment !== r.treatment || prior.start !== r.start) throw new Error("Unmatched initial lord");
      const days = 91 - r.start;
      if (r.bought && (!r.unlock || r.bought < r.unlock || r.bought > 90)) throw new Error("Invalid purchase day");
      if (r.wins + r.draws > r.attacks || r.healing !== r.trainingBill + r.pvpBill)
        throw new Error("Invalid battle or healing totals");
      if (r.emptyWindows === undefined || r.emptyWindows > days || (r.trainingIssued ?? r.sessions + r.missedTraining) < 10 * days ||
          r.issued < 10 * days || r.salary === undefined || r.salary < (2 * days - 1) * 50)
        throw new Error("Missing reset credits");
    }
  }
  return { control: summarize(baseline), trial: summarize(trial) };
}

if (import.meta.main) {
  const read = async (path: string) => await Bun.file(path).json() as Trial[];
  console.log(JSON.stringify(resetComparison(await read(process.argv[2]!), await read(process.argv[3]!)), null, 2));
}
