import { STARTING_GOLD } from "../src/economy.ts";
import { expect, test } from "bun:test";
import { payoutsNeeded, readHammer } from "../scripts/study-first-item.ts";
import { recruit, train } from "../scripts/warrior-progression.ts";
import { getStrongestUnlockedTemplateForRace } from "../src/combat/catalog.ts";

test("the third salary payout fills the attack reserve and can fund a Human Hammer at 750", async () => {
  const hammer = readHammer(await Bun.file("docs/items-and-equipment.md").text());
  expect(hammer.cost).toBe(168);
  expect(hammer.bonuses).toEqual({hp:0,damage:4,defense:0,accuracy:1,agility:1,speed:2});
  const human = getStrongestUnlockedTemplateForRace("Human", 1);
  expect(payoutsNeeded(720, human.cost, hammer.cost)).toBe(4);
  expect(payoutsNeeded(750, human.cost, hammer.cost)).toBe(3);
  const starter = recruit(human);
  const before = {...human.stats};
  train(starter, 1, "balanced", 6001, false, hammer.bonuses);
  expect(human.stats).toEqual(before);
});

test("750 starting gold leaves a reserve after every starter purchase", () => {
  expect(STARTING_GOLD).toBe(750);
  const races = ["Human", "Orc", "Elf", "Dwarf", "Goblin"] as const;
  expect(races.map(race => STARTING_GOLD - getStrongestUnlockedTemplateForRace(race, 1).cost))
    .toEqual([30, 120, 120, 120, 90]);
});
