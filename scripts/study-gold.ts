import { STARTING_GOLD } from "../src/economy.ts";
import { season } from "./simulate-season.ts";
import { readHammer } from "./study-first-item.ts";

const seed = Number(process.argv[2] ?? 1001);
const percent = Number(process.argv[3] ?? 50);
if (!Number.isSafeInteger(seed) || seed < 1 || ![40, 50, 60].includes(percent)) {
  throw new Error("Expected a positive seed and a gold percentage of 40, 50 or 60");
}
const hammer = readHammer(await Bun.file("docs/items-and-equipment.md").text());
for (const batch of [0, 10, 5] as const) {
  const results = season(batch, seed, 10, false, false, { focus: true, stat: "balanced" }, percent);
  const rows = results.map(l => ({
    plan: l.plan, race: l.race, start: l.start, level: l.level, bought: Boolean(l.bought),
    gold: l.gold, ...l.economy, hammer: l.economy.day4 >= hammer.cost,
    rosterCost: STARTING_GOLD + l.economy.salaryGold + l.economy.battleGold - l.gold,
  }));
  console.log(JSON.stringify({ percent, seed, batch, rows }));
}
