import { expect, test } from "bun:test";
import { ranks, standings } from "../scripts/report-standings.ts";

test("equal XP shares a position without changing simulation order", () => {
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
