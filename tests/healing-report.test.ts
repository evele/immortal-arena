import { expect, test } from "bun:test";
import { healingMetrics, healingReport, healingRotation, treatments } from "../scripts/report-healing.ts";

const row = {
  plan: "balanced", race: 0, policy: "mixed", start: 1, rank: 1, wins: 1, attacks: 2,
  sessions: 3, army: 1, xp30: 0, xp60: 0, xp: 30, trainingIncome: 4, healing: 5, rewards: 15,
  unlock: 0, bought: 0, level: 2, gold: 10, trainingBill: 2, pvpBill: 3,
  missedTraining: 1, expired: 2, bank: 4, short: 8, dead: 7, noTarget: 6,
};

test("healing report weights missed sessions by allowance and purchase day by buyers", () => {
  expect(healingMetrics([row]).purchaseDay).toBeNull();
  expect(healingMetrics([row, { ...row, sessions: 6, missedTraining: 0, unlock: 75, bought: 80 },
    { ...row, sessions: 0, missedTraining: 0, unlock: 90 }])).toMatchObject({
    unlocked: 2, buyers: 1, purchaseDay: 80, missedPct: 10, healing: 5, expired: 2, bank: 4,
  });
});

test("each arrival schedule covers every shopping rotation twice and wait runs once", () => {
  for (const batch of [0, 5, 10]) {
    const rotations = Array.from({ length: 6 }, (_, i) => healingRotation(1001 + i, batch));
    expect(rotations.sort()).toEqual([0, 0, 1, 1, 2, 2]);
  }
  expect(treatments.filter(t => t.policy === "wait")).toHaveLength(1);
  expect(() => healingReport([])).toThrow("Incomplete");
  const world = { seed: 1001, batch: 0, rotation: 0, care: treatments[0]!, rows: Array(100).fill(row) };
  expect(() => healingReport(Array(treatments.length * 18).fill(world))).toThrow("Unmatched");
});
