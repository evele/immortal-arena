import { expect, test } from "bun:test";
import { opening, treatment } from "../scripts/study-apothecary.ts";

test("experimental tariff rounds once per warrior and never charges for a failed heal", () => {
  expect(treatment(5, 18, 7, "full", 2)).toEqual({ hp: 18, cost: 7 });
  expect(treatment(5, 18, 6, "full", 2)).toEqual({ hp: 5, cost: 0 });
  expect(treatment(18, 18, 6, "full", 2)).toEqual({ hp: 18, cost: 0 });
  expect(treatment(5, 18, 20, "revive", 2)).toEqual({ hp: 5, cost: 0 });
  expect(treatment(0, 18, 9, "revive", 2)).toEqual({ hp: 18, cost: 9 });
  expect(treatment(0, 18, 9, "wait", 2)).toEqual({ hp: 0, cost: 0 });
});

test("opening sessions account for all five opportunities and gold", () => {
  const trial = { world: "active", interval: 15, start: 720, policy: "full", hpPerGold: 2 } as const;
  const players = opening(1001, trial);
  expect(opening(1001, trial)).toEqual(players);
  for (const p of players) {
    expect(p.attacks + p.dead + p.noTarget).toBe(5);
    expect(p.gold).toBeGreaterThanOrEqual(0);
    expect(p.hp).toBeGreaterThanOrEqual(0);
    expect(p.hp).toBeLessThanOrEqual(p.max);
  }
  expect(players[0]!.gold).toBe(players[0]!.earned - players[0]!.spent);
});
