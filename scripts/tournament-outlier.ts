import { tournament } from "../src/combat/tournament.ts";
import { awardPrizes, tournamentPrizes } from "../src/tournament-prizes.ts";
import type { TournamentEntry } from "./simulate-season.ts";

// Day-60 sensitivity check: separate the dominant warrior from its army.
const entries: TournamentEntry[] = JSON.parse(await Bun.file(process.argv[2]!).text())[60];
const owner = entries.find(l => l.lordId === "33")!;
for (const variant of ["all", "alone", "without"]) {
  const warriors = owner.warriors.filter(w =>
    variant === "all" || (w.id === "33-13") === (variant === "alone"));
  const field = entries.map(l => l === owner ? { ...l, warriors } : l);
  const { payouts } = tournamentPrizes(field.reduce((n, l) => n + l.warriors.length, 0), field.length * 100);
  let lordWins = 0, warriorWins = 0, unresolved = 0;
  let gold = 0, otherGold = 0, places = 0;
  for (let i = 0; i < 100; i++) {
    const { winner, ranking } = tournament(field, 60000000 + i, false);
    if (!winner) { unresolved++; continue; }
    const award = awardPrizes(ranking, payouts).get(owner.lordId);
    gold += award?.gold ?? 0;
    places += award?.places ?? 0;
    otherGold += (award?.gold ?? 0) - (payouts[ranking.findIndex(w => w.id === "33-13")] ?? 0);
    if (winner?.owner === owner.lordId) lordWins++;
    if (winner?.id === "33-13") warriorWins++;
  }
  console.log({ variant, size: warriors.length, lordWins, warriorWins, unresolved, gold, otherGold, places });
}
