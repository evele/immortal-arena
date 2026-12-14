import { expect, test } from "bun:test";
import { createWarriorFromTemplate, getStarterTemplate } from "../src/combat/catalog.ts";
import { simulateBattle } from "../src/combat/engine.ts";
import { buildCombatModel, buildV2Model } from "../src/combat/models.ts";

function army(id: string, count: number, level: number) {
  const warriors = Array.from({ length: count }, (_, index) =>
    createWarriorFromTemplate(getStarterTemplate("Human"), id + index, "Wretch"),
  );
  return { lordId: id, lordName: id, level, warriors };
}

function fight(attacker: ReturnType<typeof army>, defender: ReturnType<typeof army>) {
  const model = buildCombatModel("ACDFPIKMN");
  return simulateBattle({ attacker, defender, seed: 1, modelCode: model.code }, model);
}

test("same-level armies scale the duel limit by their starting size", () => {
  for (const [level, count, expected] of [[1, 1, 100], [50, 1, 296], [50, 3, 888], [50, 7, 2072]] as const) {
    const result = fight(army("a", count, level), army("b", count, level));
    expect(result.actionLimit).toBe(expected);
    expect(result.actionCount).toBeLessThan(expected);
  }
});

test("uneven armies count wounded warriors once and skip defeated warriors", () => {
  const a = army("a", 3, 1);
  const b = army("b", 1, 2);
  a.warriors[0]!.currentHp = 0;
  a.warriors[1]!.currentHp = 1;
  expect(fight(a, b).actionLimit).toBe(153);
  expect(fight(b, a).actionLimit).toBe(153);
});

test("a stalemate ends exactly at the new hard stop", () => {
  const a = army("a", 3, 1);
  const b = army("b", 3, 1);
  for (const w of [...a.warriors, ...b.warriors]) w.stats.defense = 10000;
  const result = fight(a, b);
  expect(result.outcome).toBe("draw");
  expect(result.actionCount).toBe(300);
});

test("V2 scales from level 1 to the 7v7 ceiling, including uneven armies", () => {
  const model = buildV2Model();
  for (const [level, count, expected] of [
    [1, 1, 30], [1, 7, 150], [50, 3, 134], [50, 5, 210], [50, 7, 286],
    [55, 7, 300], [90, 9, 300],
  ] as const) {
    const attacker = army("a", count, level);
    const defender = army("b", count, level);
    for (const w of [...attacker.warriors, ...defender.warriors]) w.stats.defense = 10000;
    const result = simulateBattle({ attacker, defender, seed: 1, modelCode: model.code }, model);
    expect(result.actionLimit).toBe(expected);
    expect(result.actionCount).toBe(expected);
    expect(result.outcome).toBe("draw");
  }
  const a = army("a", 3, 1);
  const b = army("b", 3, 55);
  a.warriors[0]!.currentHp = 0;
  a.warriors[1]!.currentHp = 1;
  for (const [attacker, defender] of [[a, b], [b, a]] as const) {
    const result = simulateBattle({ attacker, defender, seed: 1, modelCode: model.code }, model);
    expect(result.actionLimit).toBe(90);
  }
});
