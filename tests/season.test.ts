import { expect, test } from "bun:test";
import { createWarriorFromTemplate, WARRIOR_CATALOG } from "../src/combat/catalog.ts";
import { simulateBattle, simulateV2Outcome } from "../src/combat/engine.ts";
import { buildV2Model } from "../src/combat/models.ts";
import { multiplier, plans } from "../scripts/simulate-season.ts";

test("season multipliers use defender level minus attacker level", () => {
  expect([-10,-5,-2,0,2,5,10,15].map(multiplier)).toEqual([0.25,0.5,0.8,1,1.2,1.5,2,2.5]);
});

test("investment rotations are comparable and spend points on all four upgrades", () => {
  for (const plan of Object.values(plans)) {
    expect(plan.length).toBe(8);
    expect([...new Set(plan)].sort()).toEqual(["A","S","T","W"]);
  }
});

test("batch combat matches the detailed V2 engine across sizes, wounds and initiative ties", () => {
  const model = buildV2Model();
  const outcomes = new Set<string>();
  for (let seed = 1; seed <= 300; seed++) {
    function team(id: string, size: number, offset: number) {
      const warriors = Array.from({ length: size }, (_, i) => {
        const t = WARRIOR_CATALOG[(seed + offset + (i % 3)) % WARRIOR_CATALOG.length]!;
        const w = createWarriorFromTemplate(t, id + i, id + i);
        if (seed % 5 === 0 && i === 0) w.currentHp = 0;
        if (seed % 7 === 0 && i === 1) w.currentHp = 1;
        return w;
      });
      return { lordId: id, lordName: id, warriors, level: 1 + seed % 65 };
    }
    const attacker = team("a", seed % 11 + 1, 0);
    const defender = team("b", seed % 2 ? seed % 11 + 1 : seed % 7 + 1, seed % 2 ? 0 : 3);
    const full = simulateBattle({ attacker, defender, seed, modelCode: model.code }, model);
    outcomes.add(full.outcome);
    const winners = ["stale"];
    expect(simulateV2Outcome(attacker, defender, seed, winners)).toBe(full.outcome);
    const fallen = new Set(full.logEvents.flatMap(e => e.type === "warrior_defeat" ? [e.warriorName] : []));
    const living = attacker.warriors.filter(w => w.currentHp !== 0 && !fallen.has(w.id));
    expect(winners).toEqual(full.outcome === "attacker_win" ? living.map(w => w.id) : []);
  }
  expect(outcomes.size).toBe(3);
});
