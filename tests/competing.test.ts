import { expect, test } from "bun:test";
import { assignCare, carePolicies } from "../scripts/care-assignment.ts";
import { arrivals } from "../scripts/simulate-population.ts";
import { assignment, expandedPlans } from "../scripts/simulate-season.ts";
import { Infirmary, ledger } from "../scripts/season-recovery.ts";
import { recruit } from "../scripts/warrior-progression.ts";
import { getWarriorTemplateById } from "../src/combat/catalog.ts";
import { competingReport } from "../scripts/report-competing.ts";

test("each plan splits evenly and each lord experiences every policy", () => {
  const rotations = carePolicies.map((_, i) => assignCare(1002, 5, i));
  for (let id = 0; id < 100; id++) {
    expect(new Set(rotations.map(r => r[id]))).toEqual(new Set(carePolicies));
  }
  const plans = Array.from({ length: 100 }, (_, id) => assignment(id, 1002, true).plan);
  for (const plan of Object.keys(expandedPlans)) {
    for (const care of carePolicies) {
      expect(plans.filter((p, id) => p === plan && rotations[0]![id] === care).length)
        .toBe(plan === "balanced" ? 4 : 1);
    }
  }
  expect(() => competingReport([])).toThrow("Incomplete");
});

test("lords sharing recovery boundaries choose and pay for their own treatment", () => {
  const clinic = new Infirmary({ interval: 15, hpPerGold: 2, policy: "full", byLord: carePolicies });
  clinic.advance(14);
  const units = carePolicies.map(() => recruit(getWarriorTemplateById("human-wretch")));
  const lords = units.map((_, id) => ({ id, gold: 10 }));
  const logs = units.map(ledger);
  for (const unit of units) clinic.damage(unit, 5, "pvp");
  const prepare = (action: "training" | "pvp", last: boolean) =>
    units.map((unit, id) => clinic.prepare(unit, 18, lords[id]!, logs[id]!, action, last));
  expect(prepare("training", false)).toEqual([18,13,13,13,13]);
  expect(prepare("pvp", false)).toEqual([18,18,13,13,13]);
  expect(prepare("pvp", true)).toEqual([18,18,13,18,13]);
  expect(lords.map(l => l.gold)).toEqual([7,7,10,7,10]);
  expect(logs.map(l => l.pvpGold)).toEqual([3,3,0,3,0]);
  clinic.advance(15);
  expect(units.map(unit => clinic.hp(unit,18))).toEqual([18,18,18,18,18]);
});

test("doubling the population preserves each plan's split and the original assignments", () => {
  for (const batch of [0, 5, 10]) {
    const expanded = assignCare(1003, batch, 1, 200);
    expect(expanded.slice(0, 100)).toEqual(assignCare(1003, batch, 1));
    const plans = expanded.map((_, id) => assignment(id, 1003, true).plan);
    for (const plan of Object.keys(expandedPlans)) {
      for (const care of carePolicies) {
        expect(plans.filter((p, id) => p === plan && expanded[id] === care).length)
          .toBe(plan === "balanced" ? 8 : 2);
      }
    }
  }
});

test("400 lords retain the same arrival proportions and balanced care groups", () => {
  for (const batch of [0, 5, 10] as const) {
    const starts = arrivals(batch, 400);
    expect(starts.slice(0, 200)).toEqual(arrivals(batch, 200));
    const counts = new Map<number, number>();
    for (const day of starts) counts.set(day, (counts.get(day) ?? 0) + 1);
    expect([...counts.values()]).toEqual(batch ? [200, ...Array(50 / batch).fill(batch * 4)] : [400]);
    const care = assignCare(1001, batch, 0, 400);
    expect(care.slice(0, 200)).toEqual(assignCare(1001, batch, 0, 200));
    const shifts = carePolicies.map((_, i) => assignCare(1001, batch, i, 400));
    for (const policy of carePolicies) {
      expect(care.filter(p => p === policy)).toHaveLength(80);
      // Arrival cohorts balance over the five rotations, not within an individual season.
      for (const [day, size] of counts) {
        expect(shifts.flatMap(group => group.filter((p,id) => p === policy && starts[id] === day))).toHaveLength(size);
      }
    }
  }
});
