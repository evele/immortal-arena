import { expect, test } from "bun:test";
import { arrivals, needsSubstitute, simulate, targetPool, threshold } from "../scripts/simulate-population.ts";

test("each schedule reaches 100 lords with the intended daily arrivals", () => {
  for (const batch of [0, 10, 5] as const) {
    const starts = arrivals(batch);
    expect(starts.length).toBe(100);
    expect(starts.filter(s => s === 1).length).toBe(batch ? 50 : 100);
    expect(Math.max(...starts)).toBe(batch ? 1 + 50 / batch : 1);
    for (const day of new Set(starts.slice(50))) {
      expect(starts.filter(s => s === day).length).toBe(batch || 100);
    }
  }
});

test("the target window is inclusive and re-evaluated after a level-up", () => {
  const roster = [12, 2, 27, 28, 1, 12, 13, 23].map((level, id) =>
    ({ id, level, race: "Orc" as const, start: 1, bank: 0, spent: 0, level2: 0, xp: 0 }));
  const lord = roster[0]!;
  const used = new Set([5]);
  expect(targetPool(lord, roster, used, "random").map(l => l.id)).toEqual([1, 2, 6, 7]);
  expect(targetPool(lord, roster, used, "random", 10).map(l => l.id)).toEqual([1, 6]);
  expect(targetPool(roster[2]!, [lord], new Set(), "nearest")).toEqual([]);
  expect(targetPool(lord, [roster[2]!], used, "nearest")).toEqual([roster[2]!]);
  expect(targetPool(lord, roster, used, "nearest").map(l => l.id)).toEqual([6]);
  lord.level++;
  expect(targetPool(lord, roster, used, "random").map(l => l.id)).toEqual([2, 3, 6, 7]);
});

test("one rival allows one attack per day and unused credits cap at four days", () => {
  const sample = simulate([1, 1], "nearest", 1001);
  expect(sample).toEqual(simulate([1, 1], "nearest", 1001));
  for (const lord of sample) {
    expect(lord.spent).toBe(30);
    expect(lord.bank).toBe(19);
    expect(lord.xp).toBeLessThan(threshold(lord.level));
  }
});

test("an isolated founder stays at level one when the next lord arrives after day 30", () => {
  const sample = simulate([1, 31], "random", 1010);
  expect(sample[0]).toMatchObject({ level: 1, xp: 0, spent: 0, bank: 20 });
  expect(sample[1]!.spent).toBe(30);
  expect([threshold(1), threshold(2), threshold(3)]).toEqual([300, 900, 1800]);
});

test("a substitute consumes one existing attack per day only before level 4", () => {
  const [lord] = simulate([1], "fallback", 1010);
  expect(lord!.spent).toBe(lord!.substitutes);
  expect(lord!.spent).toBeGreaterThan(0);
  expect(lord!.spent).toBeLessThanOrEqual(30);
  expect(needsSubstitute(3, [], true)).toBe(false);
  expect(needsSubstitute(4, [], false)).toBe(false);
  expect(needsSubstitute(2, [{ ...lord!, level: 2 }], false)).toBe(false);
  expect(needsSubstitute(2, [{ ...lord!, level: 1 }], false)).toBe(false);
  expect(needsSubstitute(2, [{ ...lord!, level: 3 }], false)).toBe(true);
});
