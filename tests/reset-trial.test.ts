import { expect, test } from "bun:test";
import { resetVisits } from "../scripts/season-recovery.ts";
import { replenish } from "../src/economy.ts";
import { season } from "../scripts/simulate-season.ts";

test("noon visits belong to the new reset and a quiet window stays empty", () => {
  const times = [719,720,910];
  expect(resetVisits(times, 0, 720)).toEqual([719]);
  expect(resetVisits(times, 720, 1440)).toEqual([720,910]);
  expect(resetVisits([721], 0, 720)).toEqual([]);
});

test("unvisited windows carry training forward and only overflow expires", () => {
  const rows = season(10, 1001, 100000, false, false, { focus: true, stat: "balanced" }, 50, undefined,
    { resetHours: 12, fixedSchedule: true, interval: 15, policy: "control", hpPerGold: 2,
      activity: { peakHour: 12, sigmaHours: 4, visits: 1 } });
  for (const r of rows) {
    const days = 91 - r.start;
    const log = r.recovery!;
    expect(log.emptyWindows).toBe(days);
    expect(log.missedTraining).toBe(0);
    expect(r.progression!.sessions + log.trainingBank).toBe(log.trainingIssued);
    expect(log.trainingIssued).toBeGreaterThanOrEqual(10 * days);
    expect(r.progression!.sessions).toBeGreaterThanOrEqual(10 * days - 6);
    expect(r.economy.salaryGold).toBeGreaterThanOrEqual(50 * (2 * days - 1));
    expect(log.issued).toBeGreaterThanOrEqual(10 * days);
    expect(log.issued).toBe(r.spent + r.lost + r.bank);
    expect(r.bank).toBeLessThanOrEqual(6 * r.attacks);
  }
});

test("six grants include the current reset and only the excess expires", () => {
  let balance = 0;
  for (let i = 1; i <= 6; i++) {
    const next = replenish(balance, 5);
    expect(next).toEqual({bank: i * 5, expired: 0});
    balance = next.bank;
  }
  expect(replenish(balance, 5)).toEqual({bank: 30, expired: 5});
  expect(replenish(balance - 2, 5)).toEqual({bank: 30, expired: 3});
  expect(replenish(balance, 7)).toEqual({bank: 37, expired: 0});
  expect(replenish(41, 7)).toEqual({bank: 42, expired: 6});
});
