import { expect, test } from "bun:test";
import { metrics } from "../scripts/report-balance.ts";

test("balance rates count individual entries including shared positions", () => {
  const common = { plan: "balanced", race: 0, policy: "mixed", start: 1, wins: 1, attacks: 2,
    sessions: 3, army: 1, xp30: 0, xp60: 0, xp: 30, trainingIncome: 0, healing: 0, rewards: 15 };
  const rows = [1, 1, 10, 11, 12].map(rank => ({ ...common, rank }));
  expect(metrics(rows)).toMatchObject({ entries: 5, titles: 2, titlePct: 40, top10: 3, top10Pct: 60, rank: 7 });
  expect(() => metrics([])).toThrow("Empty balance group");
});
