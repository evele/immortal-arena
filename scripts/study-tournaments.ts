import { tournament } from "../src/combat/tournament.ts";
import { awardPrizes, tournamentPrizes } from "../src/tournament-prizes.ts";
import type { TournamentEntry } from "./simulate-season.ts";

const [, , file, runs = "1000", date] = process.argv;
const repeats = Number(runs);
if (!file || !Number.isSafeInteger(repeats) || repeats < 1) throw new Error("Expected snapshot file [replays] [day]");
const snapshots: Record<string, TournamentEntry[]> = JSON.parse(await Bun.file(file).text());
const fee = 100;

function study(day: number, entries: TournamentEntry[], protect: boolean, bracket: string) {
  const warriors = entries.reduce((sum, l) => sum + l.warriors.length, 0);
  const prizes = tournamentPrizes(warriors, fee * entries.length);
  const groups: Record<string, { entries: number; warriors: number; wins: number; paid: number; gold: number }> = {};
  const byRace: Record<string, { fighters: number; wins: number; received: number }> = {};
  const byClass: Record<string, { fighters: number; wins: number }> = {};
  const membership = new Map(entries.map(l => {
    const n = l.warriors.length;
    for (const { race, name } of l.warriors) {
      (byRace[race] ??= { fighters: 0, wins: 0, received: 0 }).fighters++;
      (byClass[name] ??= { fighters: 0, wins: 0 }).fighters++;
    }
    const size = n <= 5 ? "1-5" : n <= 10 ? "6-10" : n <= 15 ? "11-15" : "16+";
    const buckets = [size, l.plan].map(key => {
      const g = groups[key] ??= { entries: 0, warriors: 0, wins: 0, paid: 0, gold: 0 };
      g.entries++;
      g.warriors += n;
      return g;
    });
    return [l.lordId, buckets] as const;
  }));
  let unresolved = 0, actions = 0, ticks = 0, friendly = 0, payees = 0, multiple = 0;
  const winners = new Map<string, number>();
  for (let i = 0; i < repeats; i++) {
    const result = tournament(entries, day * 1000000 + i, protect);
    actions += result.actions;
    ticks += result.ticks;
    friendly += result.friendly;
    for (const w of result.fighters) byRace[w.race]!.received += w.received;
    if (!result.winner) { unresolved++; continue; }
    const { owner, race } = result.winner;
    winners.set(owner, (winners.get(owner) ?? 0) + 1);
    byRace[race]!.wins++;
    byClass[result.winner.name]!.wins++;
    const cashed = awardPrizes(result.ranking, prizes.payouts);
    payees += cashed.size;
    for (const [lord, { gold, places }] of cashed) {
      if (places > 1) multiple++;
      for (const g of membership.get(lord)!) {
        if (lord === owner) g.wins++;
        g.paid += places;
        g.gold += gold;
      }
    }
  }
  return { day, bracket, protect, repeats, unresolved, lords: entries.length, warriors, fee, payees, multiple,
    pool: prizes.pool, paid: prizes.payouts.length, first: prizes.payouts[0], actions, ticks, friendly,
    champions: winners.size, mostWins: Math.max(0, ...winners.values()), groups, byRace, byClass };
}

for (const [day, entries] of Object.entries(snapshots)) {
  if (date && day !== date) continue;
  const fields = {
    open: entries, "1-25": entries.filter(l => l.level <= 25),
    "26-50": entries.filter(l => l.level > 25 && l.level <= 50), "51+": entries.filter(l => l.level > 50),
  };
  for (const [bracket, field] of Object.entries(fields)) {
    if (field.length < 2) continue;
    for (const protect of [false, true]) console.log(JSON.stringify(study(Number(day), field, protect, bracket)));
  }
}
