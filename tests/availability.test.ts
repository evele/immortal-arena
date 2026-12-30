import { expect, test } from "bun:test";
import { assignCare, carePolicies } from "../scripts/care-assignment.ts";
import { arrivals } from "../scripts/simulate-population.ts";
import { season } from "../scripts/simulate-season.ts";

test("small worlds preserve the initial share and stagger the remaining arrivals", () => {
  for (const n of [10,20,30,50] as const) {
    expect(arrivals(0,n)).toEqual(Array(n).fill(1));
    for (const batch of [5,10] as const) {
      const starts = arrivals(batch,n);
      expect(starts.filter(day => day === 1)).toHaveLength(n/2);
      for (let day = 2; day <= 1 + 50/batch; day++) {
        const count = starts.filter(d => d === day).length;
        expect(Math.abs(count - n * batch / 100)).toBeLessThan(1);
      }
      expect(Math.max(...starts)).toBe(1 + 50/batch);
    }
  }
});

test("each player cycles through all care policies, including in a ten-lord season", () => {
  const worlds = carePolicies.map((_, i) => assignCare(1001, 5, i, 10));
  for (const world of worlds) for (const policy of carePolicies)
    expect(world.filter(p => p === policy)).toHaveLength(2);
  for (let id = 0; id < 10; id++) expect(new Set(worlds.map(w => w[id])).size).toBe(5);
});

test("one daily visit allows at most nine attacks with ten players", () => {
  const rows = season(0, 1001, 100000, false, false, { focus: true, stat: "balanced" }, 50, undefined,
    { resetHours: 12, fixedSchedule: true, interval: 15, policy: "control", hpPerGold: 2,
      activity: { peakHour: 12, sigmaHours: 4, visits: 1 } }, 10);
  for (const r of rows) {
    const a = r.availability;
    expect(a.visited).toBe(90);
    expect(a.maxOpponents).toBe(810);
    expect(r.spent).toBeLessThanOrEqual(810);
    expect(a.blocked).toBe(a.exhausted + a.fallen + a.outside);
    expect(a.outside).toBe(0);
    expect(a.expiredAfterMiss + a.expiredAfterBlock + a.expiredAfterOther).toBe(r.lost);
    expect(r.spent + r.lost + r.bank).toBe(r.recovery!.issued);
  }
});
