import { expect, test } from "bun:test";
import { winsTo55 } from "../scripts/report-attack-budget.ts";
import { threshold, lordThreshold, logarithmicWins, logarithmicThreshold, winCurves, curveThreshold } from "../scripts/simulate-population.ts";

test("extra same-level wins carry surplus XP across levels", () => {
  expect(threshold(54)).toBe(445500);
  expect(winsTo55(1, 0)).toBe(540);
  expect(winsTo55(55, threshold(54))).toBe(0);
  expect(winsTo55(54, threshold(54) - 1)).toBe(1);
  expect(winsTo55(53, threshold(53) - 1)).toBe(11);
  expect(winsTo55(53, threshold(52) + 53 * 30)).toBe(19);
});

test("logarithmic progression scales same-level wins while retaining the first 300 XP", () => {
  expect([1, 2, 5, 10, 20, 30, 40, 50].map(logarithmicWins)).toEqual([10, 12, 14, 16, 18, 19, 19, 20]);
  expect(logarithmicThreshold(0)).toBe(0);
  expect(logarithmicThreshold(1)).toBe(300);
  expect(logarithmicThreshold(54)).toBe(844500);
  expect(winsTo55(1, 0, logarithmicThreshold)).toBe(962);
  expect(winsTo55(54, logarithmicThreshold(53), logarithmicThreshold)).toBe(20);
  expect(winsTo55(54, logarithmicThreshold(54) - 1, logarithmicThreshold)).toBe(1);
  for (let level = 1; level <= 55; level++) {
    expect(logarithmicThreshold(level) - logarithmicThreshold(level - 1))
      .toBe(30 * level * logarithmicWins(level));
  }
});

test("trial curves retain the first 300 XP and accumulate rounded wins through level 55", () => {
  for (const [name, costs, totalWins, totalXp] of [
    ["log15", [10, 13, 14, 14, 15, 15], 751, 646770],
    ["linear", [10, 12, 14, 16, 18, 20], 832, 767610],
    ["quadratic12", [10, 10, 10, 11, 11, 12], 580, 496470],
    ["quadratic14", [10, 10, 11, 11, 13, 14], 624, 551070],
    ["quadratic16", [10, 10, 11, 12, 14, 16], 666, 602370],
    ["quadratic18", [10, 10, 11, 13, 15, 18], 708, 654090],
    ["quadratic", [10, 10, 12, 14, 16, 20], 753, 708300],
  ] as const) {
    const cost = curveThreshold(name);
    expect([1, 10, 20, 30, 40, 50].map(winCurves[name])).toEqual([...costs]);
    expect(cost(54)).toBe(totalXp);
    expect(cost(1)).toBe(300);
    expect(winsTo55(1, 0, cost)).toBe(totalWins);
    for (let level = 1; level <= 54; level++) {
      expect(cost(level) - cost(level - 1)).toBe(30 * level * winCurves[name](level));
      expect(winCurves[name](level + 1)).toBeGreaterThanOrEqual(winCurves[name](level));
    }
  }
});

test("default lord progression uses quadratic 10–20 without changing the warrior threshold", () => {
  expect(lordThreshold(1)).toBe(300);
  expect(lordThreshold(50) - lordThreshold(49)).toBe(30000);
  expect(lordThreshold(54)).toBe(708300);
  expect(threshold(54)).toBe(445500);
});
