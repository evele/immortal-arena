import { championshipRanks, pvpRecord } from "../src/standings.ts";
import { expect, test } from "bun:test";
import { ranks, standings } from "../scripts/report-standings.ts";

test("equal scores in secondary tables share a position without changing simulation order", () => {
  const scores = [80,100,80,45];
  expect(ranks(scores)).toEqual([2,1,2,4]);
  expect(scores).toEqual([80,100,80,45]);
  expect(() => ranks([0, NaN])).toThrow();
});

test("season XP and offensive victories award independent positions", () => {
  const common = { policy: "mixed", plan: "balanced", start: 1, level: 3, army: 1, best: 3, draws: 1 };
  const first = { wins: 2, draws: 1, losses: 0 };
  const second = { wins: 1, draws: 1, losses: 1 };
  const entries = [
    { ...common, id: 0, xp: 1000, wins: 2, attacks: 3, record: { xp30: 200, xp60: 600,
      defense: { wins: 1, draws: 1, losses: 1 }, opponents: { balanced: first } } },
    { ...common, id: 1, xp: 1100, wins: 1, attacks: 3, record: { xp30: 100, xp60: 600,
      defense: { wins: 0, draws: 1, losses: 2 }, opponents: { balanced: second } } },
  ];
  expect(standings(entries)[0]).toMatchObject({ id: 1, day30: 2, day60: 1, rank: 1, byWins: 2 });
  entries[0]!.record.defense.draws++;
  expect(() => standings(entries)).toThrow("Attack and defense totals differ");
});

test("XP comes first, then PvP KDA with draws and defenses included", () => {
  const battles = pvpRecord({ wins: 2, draws: 1, spent: 4 }, { wins: 1, draws: 2, losses: 1 });
  expect(battles).toEqual({ wins: 3, draws: 3, losses: 2 });
  expect(championshipRanks([
    { xp: 100, battles },
    { xp: 100, battles: { wins: 5, draws: 0, losses: 2 } },
    { xp: 101, battles: { wins: 1, draws: 0, losses: 5 } },
    { xp: 100, battles: { wins: 3, draws: 0, losses: 1 } },
  ])).toEqual([2, 4, 1, 2]);
});

test("undefeated lords outrank finite ratios at equal XP, idle lords score zero", () => {
  expect(championshipRanks([
    { xp: 0, battles: { wins: 0, draws: 0, losses: 0 } },
    { xp: 0, battles: { wins: 100, draws: 0, losses: 1 } },
    { xp: 0, battles: { wins: 0, draws: 1, losses: 0 } },
    { xp: 0, battles: { wins: 1, draws: 0, losses: 0 } },
  ])).toEqual([4, 3, 1, 1]);
});
