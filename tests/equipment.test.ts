import { effectiveDefense, simulateBattle, simulateV2Outcome } from "../src/combat/engine.ts";
import { buildV2Model } from "../src/combat/models.ts";
import { expect, test } from "bun:test";
import { getWarriorTemplateById } from "../src/combat/catalog.ts";
import { inventory, outfit, readMarket, resalePrice, veteran } from "../scripts/equipment.ts";
import { grant, personalThreshold, recruit, train, trainedStats, useTrainingEquipment } from "../scripts/warrior-progression.ts";

test("training defaults to barehand and requires explicit opt-in for the equipped control", () => {
  expect(useTrainingEquipment([])).toBe(false);
  expect(useTrainingEquipment(["--barehand"])).toBe(false);
  expect(useTrainingEquipment(["--armed"])).toBe(true);
  expect(() => useTrainingEquipment(["--armed", "--barehand"])).toThrow();
});

const market = readMarket(await Bun.file("docs/items-and-equipment.md").text());
const human = () => recruit(getWarriorTemplateById("human-wretch"));

test("market includes normal items for MVP races and excludes restricted subclasses", () => {
  expect(["Weapon", "Armour", "Enchanted Item"].map(slot =>
    market.items.filter(i => i.slot === slot).length)).toEqual([54,18,15]);
  expect(market.items.find(i => i.name === "Short Bow")!.eligible).toEqual(["Elf"]);
  expect(market.byRace.get("Human")!.flat().some(i => i.name === "Short Bow")).toBe(false);
});

test("a copy is assigned once and returns to inventory when the owner replaces a warrior", () => {
  const bag = inventory("recruits");
  const first = human(), second = human();
  expect(outfit(market, bag, [first,second], 167)).toBe(0);
  expect(outfit(market, bag, [first,second], 168)).toBe(168);
  expect(bag.equipped).toBe(1);
  expect(second.equipment!.damage).toBe(0);
  const bonus = first.equipment!;
  expect(outfit(market, bag, [second], 0)).toBe(0);
  expect(second.equipment).toEqual(bonus);
  expect(bag.spent).toBe(168);
});

test("level 16 unlocks one enchantment, independent of the class unlock level", () => {
  const bag = inventory("mixed");
  const unit = human();
  grant(unit, personalThreshold(14), "trainingXP");
  outfit(market, bag, [unit], 100000);
  expect(bag.equipped).toBe(2);
  expect(veteran([unit], "mixed")).toBeUndefined();
  expect(veteran([unit], "veterans")).toBe(unit);
  grant(unit, personalThreshold(15) - unit.xp, "trainingXP");
  expect(outfit(market, bag, [unit], 100000)).toBeGreaterThanOrEqual(7200);
  expect(bag.equipped).toBe(3);
  expect(veteran([unit], "mixed")).toBe(unit);
  const stats = trainedStats(unit, "balanced", unit.equipment);
  expect(stats.damage).toBe(trainedStats(unit, "balanced").damage + unit.equipment!.damage);
  const replacement = recruit(getWarriorTemplateById("human-assassin"));
  outfit(market, bag, [replacement], 0);
  expect(bag.equipped).toBe(0);
  expect(bag.idle).toBeGreaterThanOrEqual(3);
});

test("resale rounds down per copy and never sells a reassigned copy", () => {
  expect([189,210,168].map(resalePrice)).toEqual([122,136,109]);
  const hammer = market.items.find(i => i.name === "Hammer")!;
  const bag = inventory("mixed");
  bag.copies.set(hammer, 4);
  expect(outfit(market, bag, [human()], 0)).toBe(-327);
  expect(bag.copies.get(hammer)).toBe(1);
  expect(bag.sold).toBe(3);
  expect(outfit(market, bag, [human()], 0)).toBe(0);
  expect(bag.proceeds).toBe(327);
});

test("avoid replacing a weapon for a marginal improvement", () => {
  const hammer = market.items.find(i => i.name === "Hammer")!;
  const bag = inventory("mixed");
  bag.copies.set(hammer, 1);
  const unit = human();
  expect(outfit(market, bag, [unit], 189)).toBe(0);
  expect(unit.matchup.weapon).toBe("BASHING");
  expect(bag.sold).toBe(0);
});

test("all three damage types bypass only a quarter of matching armour Defense", () => {
  for (const weakTo of ["BASHING","SLASHING","PIERCING"] as const) {
    const defender = { stats: {...human().template.stats, defense: 60}, matchup: { armour: { weakTo, defense: 40 } } };
    for (const weapon of ["BASHING","SLASHING","PIERCING"] as const) {
      expect(effectiveDefense({matchup: {weapon}}, defender)).toBe(weapon === weakTo ? 50 : 60);
    }
    expect(effectiveDefense({}, defender)).toBe(60);
  }
});

test("detailed and batch combat use the same equipment matchup", () => {
  const model = buildV2Model();
  const side = (id: string, weakTo: "SLASHING" | "BASHING") => ({
    lordId: id, lordName: id, level: 30, warriors: [{id, name: id, race: "Human" as const,
      stats: {hp:100, damage:24, defense:60, accuracy:30, agility:10, speed:20},
      matchup: {weapon: "BASHING" as const, armour: {weakTo, defense:50}}}],
  });
  const attacker = side("a","SLASHING");
  const defender = side("b","BASHING");
  let changed = 0;
  for (let seed = 1; seed <= 100; seed++) {
    const full = simulateBattle({attacker, defender, seed, modelCode: model.code}, model);
    expect(simulateV2Outcome(attacker, defender, seed)).toBe(full.outcome);
    if (full.outcome !== simulateV2Outcome(attacker, side("b","SLASHING"), seed)) changed++;
  }
  expect(changed).toBeGreaterThan(0);
});

test("barehand training ignores gear without removing it from the warrior", () => {
  const equipped = human(), plain = human();
  const bag = inventory("mixed");
  outfit(market, bag, [equipped], 10000);
  const gear = structuredClone(equipped.equipment);
  const matchup = structuredClone(equipped.matchup);
  expect(bag.equipped).toBeGreaterThan(0);
  for (let seed = 1; seed <= 12; seed++) {
    const run = (unit: typeof plain) => {
      const hp = { currentHp: 12, remaining: new Map<string, number>() };
      const outcome = train(unit, 1, "balanced", seed, false, undefined, hp, true);
      return [outcome, hp.remaining, unit.xp, unit.trainer];
    };
    expect(run(equipped)).toEqual(run(plain));
  }
  expect(equipped.equipment).toEqual(gear);
  expect(equipped.matchup).toEqual(matchup);
  expect(trainedStats(equipped, "balanced", equipped.equipment)).not.toEqual(trainedStats(plain, "balanced"));
});
