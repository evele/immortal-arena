import { championshipRanks, pvpRecord, type BattleRecord as RecordLine } from "../src/standings.ts";
type Entry = {
  id: number; race?: number; order?: string; plan: string; policy: string; start: number; xp: number; level: number; army: number;
  best: number; attacks: number; wins: number; draws: number;
  record: { xp30: number; xp60: number; battles30?: RecordLine | undefined; battles60?: RecordLine | undefined; defense: RecordLine; opponents: Record<string, RecordLine> };
};
type World = { permute?: boolean; expanded?: boolean; seed: number; batch: number; rotation: number; armed: boolean; fillFirst: boolean; revised: boolean; rows: Entry[] };

// Competition ranking keeps ties shared and never reorders the input.
export function ranks(scores: number[]) {
  if (!scores.every(Number.isFinite)) throw new Error("Missing ranking score");
  const sorted = [...scores].sort((a,b) => b-a);
  return scores.map(score => sorted.indexOf(score)+1);
}

export function standings(rows: Entry[]) {
  const rank = championshipRanks(rows.map(r => ({
    xp: r.xp, battles: pvpRecord({ ...r, spent: r.attacks }, r.record.defense),
  })));
  const day30 = championshipRanks(rows.map(r => ({ xp: r.record.xp30, battles: r.record.battles30 })));
  const day60 = championshipRanks(rows.map(r => ({ xp: r.record.xp60, battles: r.record.battles60 })));
  const byWins = ranks(rows.map(r => r.wins));
  const combined = ranks(rows.map(r => r.wins + r.record.defense.wins));
  const result = rows.map((r,i) => {
    const losses = r.attacks - r.wins - r.draws;
    const offense = { wins: r.wins, draws: r.draws, losses };
    for (const k of ["wins","draws","losses"] as const) {
      if (offense[k] < 0 || Object.values(r.record.opponents).reduce((n,o) => n+o[k],0) !== offense[k])
        throw new Error("Attack totals disagree with opponent records");
    }
    return { rank: rank[i]!, day30: day30[i]!, day60: day60[i]!, byWins: byWins[i]!, combined: combined[i]!,
      id: r.id, ...(r.order ? { order:r.order, race:r.race } : {}), plan: r.plan, policy: r.policy, start: r.start, xp: r.xp, level: r.level, army: r.army,
      best: r.best, ...offense, defense: r.record.defense, opponents: r.record.opponents };
  });
  const delta = result.reduce((s,r) => [s[0]! + r.wins - r.defense.losses, s[1]! + r.losses - r.defense.wins,
    s[2]! + r.draws - r.defense.draws], [0,0,0]);
  if (delta.some(n => n !== 0)) throw new Error("Attack and defense totals differ");
  return result.sort((a,b) => a.rank-b.rank || a.id-b.id);
}
type Ranked = ReturnType<typeof standings>[number];
const round = (n: number) => +n.toFixed(2);
function totals(rows: RecordLine[]) {
  const wins = rows.reduce((n,r) => n+r.wins,0);
  const draws = rows.reduce((n,r) => n+r.draws,0);
  const losses = rows.reduce((n,r) => n+r.losses,0);
  const fights = wins+draws+losses;
  return { fights, wins, draws, losses, winPct: fights ? round(100*wins/fights) : null };
}

function summary(rows: Ranked[]) {
  const count = (fn: (r: Ranked) => boolean) => rows.filter(fn).length;
  const mean = (fn: (r: Ranked) => number) => round(rows.reduce((s,r) => s+fn(r),0)/rows.length);
  const positions = rows.map(r => r.rank).sort((a,b) => a-b);
  return { n: rows.length, titles: count(r => r.rank === 1), podium: count(r => r.rank <= 3),
    top10: count(r => r.rank <= 10), bottom10: count(r => r.rank > 90), last: count(r => r.rank === 100),
    mean30: mean(r => r.day30), mean60: mean(r => r.day60), meanRank: mean(r => r.rank),
    medianRank: (positions[Math.floor(rows.length/2)]! + positions[Math.floor((rows.length-1)/2)]!)/2,
    meanLevel: mean(r => r.level), highestAttackWins: count(r => r.byWins === 1),
    highestTotalWins: count(r => r.combined === 1), attack: totals(rows), defense: totals(rows.map(r => r.defense)) };
}

if (import.meta.main) {
  const data: World[] = (await Bun.stdin.text()).trim().split("\n").map(line => JSON.parse(line));
  const permute = data[0]?.permute ?? false;
  const seeds = permute ? [1001,1002,1003,1004,1005,1006] : [1001,1002,1003];
  if (data.some(w => (w.permute ?? false) !== permute)) throw new Error("Mixed order studies");
  const expanded = data[0]?.expanded ?? false;
  if (data.some(w => (w.expanded ?? false) !== expanded)) throw new Error("Mixed strategy sets");
  const seen = new Set<string>();
  const seasons = data.map(w => {
    const key = [w.armed,w.seed,w.batch,w.rotation].join("-");
    if (seen.has(key) || !w.fillFirst || !w.revised || w.rows.length !== 100 || new Set(w.rows.map(r => r.id)).size !== 100)
      throw new Error("Duplicate or invalid world " + key);
    if (expanded) {
      const groups = new Set(w.rows.map(r => r.plan));
      if (groups.size !== 17 || !groups.has("balanced")) throw new Error("Invalid plan count");
      for (const plan of groups) {
        for (let race = 0; race < 5; race++) {
          const count = w.rows.filter(r => r.plan === plan && r.race === race).length;
          if (count !== (plan === "balanced" ? 4 : 1)) throw new Error("Invalid starter distribution in " + key);
        }
      }
    }
    if (permute) {
      const balanced = w.rows.filter(r => r.plan === "balanced");
      if (new Set(balanced.map(r => r.order)).size !== 20 ||
          balanced.some(r => r.order?.split("").sort().join("") !== "ASTW") ||
          w.rows.some(r => r.plan !== "balanced" && r.order)) throw new Error("Invalid balanced orders");
    }
    seen.add(key);
    return { armed: w.armed, seed: w.seed, batch: w.batch, rotation: w.rotation, rows: standings(w.rows) };
  });
  const modes = expanded ? [false,true,null] : [false,true];
  const reports = modes.map(armed => {
    const sample = seasons.filter(s => armed === null || s.armed === armed);
    if (armed !== null) for (const seed of seeds) for (const batch of [0,5,10]) for (const rotation of [0,1,2])
      if (!seen.has([armed,seed,batch,rotation].join("-"))) throw new Error("Incomplete season study");
    if (sample.length !== seeds.length * 9 * (armed === null ? 2 : 1)) throw new Error("Wrong season count");
    const rows = sample.flatMap(s => s.rows);
    function group(key: (r: Ranked) => string, entries = rows) {
      return Object.fromEntries([...new Set(entries.map(key))].sort().map(name => [name, summary(entries.filter(r => key(r) === name))]));
    }
    const plans = group(r => r.plan);
    const balanced = rows.filter(r => r.order);
    const orders = group(r => r.order!, balanced);
    if (permute && armed !== null) {
      const coverage = new Set(sample.flatMap(w => w.rows.filter(r => r.order)
        .map(r => [r.order, r.race, w.batch, r.policy].join("/"))));
      if (coverage.size !== 24*5*3*3 || Object.keys(orders).length !== 24 ||
          Object.values(orders).some(o => o.n !== 45)) throw new Error("Unbalanced schedule");
    }
    return { armed, worlds: sample.length, all: summary(rows), plans,
      ...(permute ? { orders, firstPoint: group(r => r.order![0]!, balanced) } : {}), policies: group(r => r.policy),
      combinations: group(r => r.plan + "/" + r.policy), arrivals: group(r => r.start === 1 ? "first" : "later"),
      versus: Object.fromEntries(Object.keys(plans).map(plan => [plan, Object.fromEntries(Object.keys(plans).map(rival =>
        [rival, totals(rows.filter(r => r.plan === plan).map(r => r.opponents[rival]!))]))])) };
  });
  const template = await Bun.file("scripts/standings.html").text();
  const payload = JSON.stringify(seasons, (key, value) => key === "opponents" ? undefined : value).replaceAll("<","\\u003c");
  await Bun.write(permute ? "docs/standings-orders.html" : expanded ? "docs/standings-expanded.html" : "docs/standings.html", template.replace("/*SEASONS*/", () => payload));
  console.log(JSON.stringify(reports,null,2));
}
