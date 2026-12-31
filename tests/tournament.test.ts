import { expect, test } from "bun:test";
import { tournament } from "../src/combat/tournament.ts";
import type { Race } from "../src/combat/types.ts";
import { awardPrizes, tournamentPrizes } from "../src/tournament-prizes.ts";

test("every WSOP band distributes the integer 80% pool in finishing order", () => {
  for (let n = 2; n <= 3001; n++) {
    const collected = n * 103;
    const { payouts, pool, withheld } = tournamentPrizes(n, collected);
    expect(payouts.reduce((a, b) => a + b, 0)).toBe(Math.floor(collected * 0.8));
    expect(pool + withheld).toBe(collected);
    expect(payouts.every((p, i) => p > 0 && (!i || p <= payouts[i - 1]!))).toBe(true);
  }
  const { payouts } = tournamentPrizes(400, 40000);
  expect(payouts).toHaveLength(60);
  expect(payouts.slice(0, 3)).toEqual([8000, 4480, 2720]);
  expect(payouts.at(-1)).toBe(131);
  expect(() => tournamentPrizes(1, 100)).toThrow();
});

function fighter(id: string, race: Race, speed = 1) {
  return { id, name: id, race, currentHp: 0,
    stats: { hp: 5, damage: 100, defense: 1, accuracy: 100, agility: 1, speed } };
}

test("ownership filters before hatred; each warrior places separately", () => {
  const entries = [
    { lordId: "a", lordName: "a", warriors: [fighter("fast", "Orc", 300), fighter("ally", "Human")] },
    { lordId: "b", lordName: "b", warriors: [fighter("rival", "Elf")] },
    { lordId: "c", lordName: "c", warriors: [fighter("other", "Dwarf")] },
  ];
  const open = tournament(entries, 12, false);
  expect(open.friendly).toBeGreaterThan(0);
  expect(open.ranking[0]!.owner).toBe("a");
  expect(open.ranking.at(-1)!.id).toBe("ally");
  const protectedRun = tournament(entries, 12, true);
  expect(protectedRun.friendly).toBe(0);
  expect(protectedRun.winner?.id).toBe("fast");
  expect(protectedRun.fighters.filter(w => w.currentHp > 0)).toHaveLength(1);
  expect(protectedRun.ranking.map(w => w.id).sort()).toEqual(["ally", "fast", "other", "rival"]);
  const { payouts } = tournamentPrizes(protectedRun.ranking.length, 300);
  expect(awardPrizes(protectedRun.ranking, payouts).get("a")).toEqual({ gold: 240, places: 2 });
  expect(awardPrizes(open.ranking, payouts).get("a")).toEqual({ gold: 168, places: 1 });
  expect(entries[0]!.warriors[0]!.currentHp).toBe(0);
  expect(tournament(entries, 12, true)).toEqual(protectedRun);
});

test("a stalemate does not fabricate a champion or ranked payees", () => {
  const entries = ["a", "b"].map(id => {
    const w = fighter(id, "Human", 300);
    w.stats.defense = 100000;
    return { lordId: id, lordName: id, warriors: [w] };
  });
  expect(tournament(entries, 1, false).ranking).toEqual([]);
});
