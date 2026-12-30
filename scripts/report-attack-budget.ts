import { competingReport, type World } from "./report-competing.ts";
import { arrivals, threshold, curveThreshold, type WinCurve } from "./simulate-population.ts";

type Entry = World["rows"][number] & {
  issued: number; draws: number; penalty: number; bonus: number; lowerRewards: number;
  outOfRange: number; repeatsOnly: number; fallenTargets: number;
};
export type Season = Omit<World, "rows"> & { rows: Entry[]; armed?: boolean; curve?: WinCurve; resetHours?: 12 | 24 };

// End-of-season diagnostic only. Keep the original XP and give no new daily allowances.
export function winsTo55(level: number, xp: number, cost = threshold) {
  let wins = 0;
  while (level < 55) {
    const reward = 30 * level;
    const needed = Math.ceil((cost(level) - xp) / reward);
    xp += needed * reward;
    wins += needed;
    level++;
  }
  return wins;
}

function summarizeBudget(rows: Entry[], cost: typeof threshold) {
  const sum = (value: (r: Entry) => number) => rows.reduce((s, r) => s + value(r), 0);
  const mean = (value: (r: Entry) => number) => +(sum(value) / rows.length).toFixed(2);
  const pct = (n: number, total: number) => +(100 * n / total).toFixed(2);
  function levelAt(xp: number) {
    let level = 1;
    while (xp >= cost(level)) level++;
    return level;
  }
  const below = rows.filter(r => !r.unlock);
  const remaining = below.map(r => winsTo55(r.level, r.xp, cost));
  return {
    entries: rows.length, day30Level: mean(r => levelAt(r.xp30)), day60Level: mean(r => levelAt(r.xp60)),
    level: mean(r => r.level), xp: mean(r => r.xp),
    unlocked: rows.length - below.length, bought: rows.filter(r => r.bought).length,
    issued: mean(r => r.issued), spent: mean(r => r.attacks), expired: mean(r => r.expired),
    bank: mean(r => r.bank), usedPct: pct(sum(r => r.attacks), sum(r => r.issued)),
    wins: mean(r => r.wins), draws: mean(r => r.draws), winPct: pct(sum(r => r.wins), sum(r => r.attacks)),
    noTarget: mean(r => r.noTarget), outOfRange: mean(r => r.outOfRange),
    repeatsOnly: mean(r => r.repeatsOnly), fallenTargets: mean(r => r.fallenTargets), dead: mean(r => r.dead),
    lowerRewards: mean(r => r.lowerRewards), penalty: mean(r => r.penalty), bonus: mean(r => r.bonus),
    lowerRewardPct: pct(sum(r => r.lowerRewards), sum(r => r.wins + r.draws)),
    neutralXp: mean(r => r.xp + r.penalty - r.bonus),
    neutralAtTarget: rows.filter(r => r.xp + r.penalty - r.bonus >= cost(54)).length,
    winsNeededAmongLocked: below.length ? +(remaining.reduce((s,n) => s + n, 0) / below.length).toFixed(2) : null,
    enoughBank: below.filter((r,i) => r.bank >= remaining[i]!).length,
    enoughIncludingExpired: below.filter((r,i) => r.bank + r.expired >= remaining[i]!).length,
  };
}

export function attackReport(worlds: Season[], seeds: 2 | 6 = 6) {
  const policies = competingReport(worlds, seeds);
  const armed = worlds[0]!.armed;
  if (worlds.some(w => w.armed !== armed)) throw new Error("Mixed training equipment modes");
  const resetHours = worlds[0]!.resetHours;
  if (worlds.some(w => w.resetHours !== resetHours)) throw new Error("Mixed reset intervals");
  const curve = worlds[0]!.curve;
  if (worlds.some(w => w.curve !== curve)) throw new Error("Mixed progression curves");
  const cost = curve ? curveThreshold(curve) : threshold;
  const budget = (entries: Entry[]) => summarizeBudget(entries, cost);
  const population = worlds[0]!.rows.length;
  if (population !== 100 && population !== 200 && population !== 400) throw new Error("Unexpected population");
  const rows = worlds.flatMap(w => w.rows);
  for (const w of worlds) {
    if (w.batch !== 0 && w.batch !== 5 && w.batch !== 10) throw new Error("Unexpected batch");
    const starts = arrivals(w.batch, population);
    if (w.rows.some(r => r.start !== starts[r.id])) throw new Error("Unexpected arrival schedule");
  }
  for (const r of rows) {
    if (r.trainingIssued !== undefined && r.trainingIssued !== r.sessions + r.missedTraining + (r.trainingBank ?? 0))
      throw new Error("Inconsistent training credits");
    if (r.xp < cost(r.level - 1) || r.xp >= cost(r.level) ||
        r.issued !== r.attacks + r.expired + r.bank ||
        r.noTarget !== r.outOfRange + r.repeatsOnly + r.fallenTargets ||
        Boolean(r.unlock) !== (r.xp >= cost(54)))
      throw new Error("Inconsistent attack or unlock accounting");
  }
  const champions = rows.filter(r => r.rank === 1);
  return {
    curve, armed, resetHours, population, seasons: worlds.length, targetXp: cost(54),
    maxLevel: Math.max(...rows.map(r => r.level)), maxXp: Math.max(...rows.map(r => r.xp)),
    leader: budget([champions.reduce((a, b) => a.xp >= b.xp ? a : b)]),
    overall: budget(rows), champions: budget(champions),
    topDecile: budget(rows.filter(r => r.rank <= population / 10)),
    byPolicy: policies.map(p => {
      const group = rows.filter(r => r.treatment === p.treatment);
      return { ...p, topDecile: group.filter(r => r.rank <= population / 10).length,
        actions: budget(group), championActions: p.titles ? budget(group.filter(r => r.rank === 1)) : null };
    }),
    bySchedule: [0, 5, 10].map(batch => {
      const seasons = worlds.filter(w => w.batch === batch);
      const entries = seasons.flatMap(w => w.rows);
      const buyers = entries.filter(r => r.bought);
      return {
        arrivalsPerDay: batch * population / 100,
        initial: batch ? population / 2 : population,
        seasons: seasons.length, maxLevel: Math.max(...entries.map(r => r.level)),
        reached50: entries.filter(r => r.level >= 50).length,
        seasonsWithBuyer: seasons.filter(w => w.rows.some(r => r.bought)).length,
        purchaseDays: buyers.map(r => r.bought).sort((a,b) => a - b),
        lateBuyers: buyers.filter(r => r.start > 1).length,
        overall: budget(entries), champions: budget(entries.filter(r => r.rank === 1)),
      };
    }),
  };
}

if (import.meta.main) {
  console.log(JSON.stringify(attackReport(JSON.parse(await Bun.stdin.text()), process.argv.includes("--pilot") ? 2 : 6), null, 2));
}
