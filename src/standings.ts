export type BattleRecord = { wins: number; draws: number; losses: number };

export function pvpRecord(
  lord: { wins: number; draws: number; spent: number },
  defense: BattleRecord,
): BattleRecord {
  return {
    wins: lord.wins + defense.wins,
    draws: lord.draws + defense.draws,
    losses: lord.spent - lord.wins - lord.draws + defense.losses,
  };
}

function kda(record?: BattleRecord) {
  if (!record) return 0;
  const successes = record.wins + record.draws;
  return successes === 0 ? 0 : successes / record.losses;
}

// Competition ranking. Historical snapshots without records use XP alone.
export function championshipRanks(rows: { xp: number; battles?: BattleRecord | undefined }[]) {
  const ranked = rows.map(({ xp, battles }, index) => {
    if (!Number.isFinite(xp)) throw new Error("Missing ranking score");
    return { index, xp, ratio: kda(battles) };
  }).sort((a, b) => b.xp - a.xp || (a.ratio === b.ratio ? 0 : a.ratio > b.ratio ? -1 : 1));
  const places: number[] = [];
  let place = 0;
  ranked.forEach((row, i) => {
    const previous = ranked[i - 1];
    if (row.xp !== previous?.xp || row.ratio !== previous.ratio) place = i + 1;
    places[row.index] = place;
  });
  return places;
}
