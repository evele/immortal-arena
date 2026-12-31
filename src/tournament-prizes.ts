// WSOP Online MTT, "top 15% paid", by warrior count. Basis points per
// position, grouped at the rank boundaries below. See docs/tournaments.md.
const ends = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 15, 20, 25, 30, 35, 40, 50, 60,
  75, 100, 125, 150, 175, 200, 225, 250, 275, 300, 350, 400, 450, 500, 550];
const tables: [number, number[]][] = [
  [2, [10000]],
  [10, [7000, 3000]],
  [20, [5000, 3000, 2000]],
  [30, [3700, 2500, 1500, 1200, 1100]],
  [40, [3500, 2200, 1500, 1100, 900, 800]],
  [50, [3200, 1800, 1250, 1050, 830, 730, 620, 520]],
  [60, [3000, 1750, 1220, 1020, 810, 710, 610, 510, 370]],
  [75, [2900, 1700, 1200, 1000, 800, 690, 590, 490, 350, 280]],
  [100, [2850, 1650, 1000, 800, 690, 590, 490, 340, 270, 220, 220]],
  [125, [2800, 1620, 930, 730, 630, 530, 420, 280, 210, 175, 175, 160]],
  [150, [2750, 1600, 910, 710, 610, 510, 390, 250, 180, 140, 140, 130, 120]],
  [200, [2700, 1575, 900, 700, 600, 500, 380, 240, 170, 130, 130, 105, 95, 91]],
  [250, [2650, 1550, 885, 680, 580, 480, 360, 240, 170, 130, 130, 100, 80, 75, 70]],
  [300, [2600, 1500, 880, 680, 570, 470, 360, 240, 170, 130, 130, 95, 75, 65, 60, 55]],
  [350, [2550, 1450, 860, 660, 560, 460, 350, 230, 160, 120, 120, 90, 60, 55, 53, 50, 46]],
  [400, [2500, 1400, 850, 650, 550, 450, 340, 230, 150, 120, 120, 80, 52, 47, 44, 43, 42, 41]],
  [500, [2450, 1375, 840, 640, 540, 440, 330, 220, 145, 110, 110, 80, 50, 40, 37, 35, 34, 33, 32]],
  [600, [2400, 1270, 830, 630, 530, 430, 320, 210, 140, 110, 110, 80, 50, 40, 35, 30, 28, 27, 22, 21]],
  [700, [2350, 1250, 820, 620, 520, 420, 310, 200, 140, 110, 110, 70, 45, 35, 32, 25, 24, 23, 22, 18, 17]],
  [800, [2300, 1215, 800, 600, 500, 400, 290, 180, 130, 100, 100, 60, 40, 31, 29, 24, 23, 22, 21, 19, 17, 16]],
  [900, [2250, 1170, 790, 590, 490, 390, 290, 180, 130, 90, 90, 60, 40, 31, 29, 22, 21, 20, 19, 18, 16, 15, 14]],
  [1000, [2200, 1135, 790, 590, 490, 390, 290, 180, 130, 90, 90, 59, 40, 29, 27, 21, 20, 19, 18, 17, 15, 14, 12, 11]],
  [1250, [2150, 1110, 770, 570, 470, 370, 270, 160, 120, 90, 90, 50, 40, 29, 27, 21, 20, 19, 18, 17, 14, 14, 12, 11, 11]],
  [1500, [2100, 1110, 770, 570, 470, 370, 270, 160, 120, 90, 90, 50, 37, 27, 25, 20, 19, 18, 17, 16, 14, 12, 11, 11, 10, 10]],
  [1750, [2050, 1060, 770, 570, 470, 370, 270, 160, 120, 90, 90, 50, 37, 27, 25, 20, 19, 18, 17, 16, 12, 11, 11, 10, 10, 9, 9]],
  [2000, [2000, 1050, 770, 570, 470, 370, 270, 160, 120, 90, 90, 50, 37, 27, 25, 19, 18, 17, 16, 15, 12, 11, 10, 10, 9, 9, 8, 8]],
  [2250, [1950, 1015, 750, 550, 450, 350, 250, 140, 110, 80, 80, 50, 37, 27, 25, 19, 18, 17, 16, 15, 12, 11, 10, 9, 9, 8, 8, 7, 7]],
  [2500, [1900, 1005, 750, 550, 450, 350, 250, 140, 110, 80, 80, 45, 33, 24, 22, 18, 17, 16, 15, 14, 11, 10, 9, 9, 8, 8, 8, 7, 7, 6]],
  [2750, [1850, 980, 730, 530, 430, 330, 230, 120, 100, 70, 70, 41, 31, 23, 22, 18, 17, 16, 15, 14, 11, 10, 9, 9, 8, 8, 8, 7, 7, 6, 6]],
  [3000, [1800, 980, 730, 530, 430, 330, 230, 120, 100, 70, 70, 41, 31, 23, 22, 18, 17, 16, 15, 14, 11, 10, 9, 8, 8, 7, 7, 6, 6, 6, 5, 5]],
  [Infinity, [1750, 980, 730, 530, 430, 330, 230, 120, 90, 70, 70, 39, 30, 23, 22, 18, 17, 16, 15, 14, 11, 10, 9, 8, 7, 6, 6, 6, 6, 5, 5, 5, 4]],
];

export function tournamentPrizes(warriors: number, collected: number) {
  const table = tables.find(([limit]) => warriors <= limit);
  if (!table || !Number.isSafeInteger(warriors) || warriors < 2) throw new Error("Expected at least two warriors");
  if (!Number.isSafeInteger(collected * 10000) || !Number.isInteger(collected) || collected < 0)
    throw new Error("Invalid gold total");
  const pool = Math.floor(collected * 4 / 5);
  const shares = table[1].flatMap((rate, i) =>
    Array<number>(ends[i]! - (ends[i - 1] ?? 0)).fill(rate));
  const payouts = shares.map(rate => Math.floor(pool * rate / 10000));
  const left = pool - payouts.reduce((a, b) => a + b, 0);
  // Largest remainders, earlier finish breaks equal fractions.
  const order = shares.map((rate, rank) => ({ rank, remainder: pool * rate % 10000 }))
    .sort((a, b) => b.remainder - a.remainder || a.rank - b.rank);
  for (const { rank } of order.slice(0, left)) payouts[rank]!++;
  return { pool, withheld: collected - pool, payouts };
}

// Aggregate only after paying each individual finish, including repeat owners.
export function awardPrizes(ranking: readonly { owner: string }[], payouts: readonly number[]) {
  if (ranking.length < payouts.length) throw new Error("Incomplete tournament ranking");
  const awards = new Map<string, { gold: number; places: number }>();
  payouts.forEach((gold, rank) => {
    if (!gold) return;
    const owner = ranking[rank]!.owner;
    const award = awards.get(owner) ?? { gold: 0, places: 0 };
    award.gold += gold;
    award.places++;
    awards.set(owner, award);
  });
  return awards;
}
