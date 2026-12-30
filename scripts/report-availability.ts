import type { season } from "./simulate-season.ts";
import type { Season } from "./report-attack-budget.ts";
import { expandedPlans } from "./simulate-season.ts";

type Access = ReturnType<typeof season>[number]["availability"];
type Row = Season["rows"][number] & { availability: Access; emptyWindows: number; start: number; noTarget: number };
type Trial = Omit<Season,"rows"> & {rows: Row[]};

function summary(rows: Row[]) {
  const sum = (get: (r: Row) => number) => rows.reduce((s,r) => s + get(r),0);
  const round = (x: number) => +x.toFixed(2);
  const mean = (get: (r: Row) => number) => round(sum(get)/rows.length);
  const pct = (part: number, all: number) => round(100*part/all);
  const visits = sum(r => r.availability.visited);
  const issued = sum(r => r.issued);
  return {
    entries: rows.length, level: mean(r => r.level), boughtPct: pct(sum(r => Number(!!r.bought)),rows.length),
    issued: mean(r => r.issued), spent: mean(r => r.attacks), usedPct: pct(sum(r => r.attacks), issued),
    expired: mean(r => r.expired), bank: mean(r => r.bank),
    visited: mean(r => r.availability.visited), blockedPct: pct(sum(r => r.availability.blocked), visits),
    exhaustedPct: pct(sum(r => r.availability.exhausted), visits),
    outsidePct: pct(sum(r => r.availability.outside), visits),
    fallenPct: pct(sum(r => r.availability.fallen), visits),
    blockedWithoutAttack: sum(r => r.availability.empty),
    noTargetAttempts: mean(r => r.noTarget),
    expiredAfterBlock: mean(r => r.availability.expiredAfterBlock),
    expiredAfterMiss: mean(r => r.availability.expiredAfterMiss),
    expiredAfterOther: mean(r => r.availability.expiredAfterOther),
    // Even if all other lords were always available, a player can attack each
    // at most once per visited reset. Exclude the balance still held at the end.
    minExpired: mean(r => Math.max(0,r.issued - r.bank - r.availability.maxOpponents)),
    unavoidableUnusedPct: pct(sum(r => Math.max(0,r.issued-r.availability.maxOpponents)),issued),
  };
}

export function availabilityReport(worlds: Trial[]) {
  const population = worlds[0]?.rows.length;
  if (!population || worlds.length !== 30 || new Set(worlds.map(w => [w.seed,w.batch,w.shift].join("/"))).size !== 30)
    throw Error("Expected 30 different pilot seasons");
  for (const w of worlds) {
    if (w.rows.length !== population || w.armed !== false || w.resetHours !== 12 || w.curve !== "quadratic")
      throw Error("Unexpected season settings");
    if (w.rows.some(r => "profile" in r)) throw Error("Expected nearest-level targeting");
    for (const r of w.rows) {
      const a = r.availability;
      if (a.visited + r.emptyWindows !== 2 * (91 - r.start) || a.blocked > a.visited ||
          a.blocked !== a.outside + a.exhausted + a.fallen || a.maxOpponents < r.attacks ||
          r.issued !== r.attacks + r.expired + r.bank ||
          r.expired !== a.expiredAfterBlock + a.expiredAfterMiss + a.expiredAfterOther)
        throw Error("Invalid attack or reset accounting");
    }
  }
  const rows = worlds.flatMap(w => w.rows);
  for (const plan of Object.keys(expandedPlans)) {
    if (rows.filter(r => r.plan === plan).length !== rows.length/(plan === "balanced" ? 5 : 20))
      throw Error("Unexpected investment mix for " + plan);
  }
  return {population, seasons: worlds.length, overall: summary(rows),
    champions: summary(rows.filter(r => r.rank === 1)),
    byArrival: [0,5,10].map(batch => ({ batch, ...summary(worlds.filter(w => w.batch === batch).flatMap(w => w.rows)) }))};
}

if (import.meta.main) {
  const results = [];
  for (const path of process.argv.slice(2)) results.push(availabilityReport(JSON.parse(await Bun.file(path).text())));
  console.log(JSON.stringify(results,null,2));
}
