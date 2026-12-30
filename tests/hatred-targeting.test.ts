import { expect, test } from "bun:test";
import { simulateBattle, simulateV2Outcome } from "../src/combat/engine.ts";
import { buildV2Model } from "../src/combat/models.ts";
import type { Race, WarriorSnapshot } from "../src/combat/types.ts";

const model = buildV2Model();

function fighter(name: string, race: Race, speed = 1, currentHp = 100): WarriorSnapshot {
  return { id: name, name, race, currentHp,
    stats: { hp: 100, damage: 500, defense: 0, accuracy: 500, speed, agility: 1 } };
}

function side(id: string, ...warriors: WarriorSnapshot[]) {
  return { lordId: id, lordName: id, warriors };
}

function firstTarget(race: Race, opponents: WarriorSnapshot[], seed: number, defending = false) {
  const fast = side("fast", fighter("actor", race, 300));
  const slow = side("slow", ...opponents);
  const attacker = defending ? slow : fast;
  const defender = defending ? fast : slow;
  const result = simulateBattle({ attacker, defender, seed, modelCode: model.code }, model);
  const event = result.logEvents[0]!;
  if (!("defenderName" in event)) throw Error("Expected an attack or miss");
  return event.defenderName;
}

test("all five races prioritize a wounded hated enemy on attack and defense", () => {
  for (const [race, hated] of [["Orc","Human"], ["Human","Goblin"], ["Goblin","Elf"],
    ["Elf","Dwarf"], ["Dwarf","Orc"]] as const) {
    const enemies = [fighter("other",race), fighter("wounded",hated,1,1), fighter("last",race)];
    for (let seed = 1; seed <= 20; seed++) {
      expect(firstTarget(race, enemies, seed, seed % 2 === 0)).toBe("wounded");
    }
  }
});

test("seeded selection samples only the living preferred pool, then falls back uniformly", () => {
  const others = [fighter("a","Elf"), fighter("b","Human")];
  const preferred = [fighter("c","Orc"), fighter("d","Orc")];
  const all = [others[0]!, preferred[0]!, others[1]!, preferred[1]!, fighter("dead","Orc",1,0)];
  for (let seed = 1; seed <= 100; seed++) {
    const expected = firstTarget("Dwarf", preferred, seed);
    expect(firstTarget("Dwarf", all, seed)).toBe(expected);
    const fallback = firstTarget("Dwarf", [...others, fighter("dead","Orc",1,0)], seed);
    expect(fallback).toBe(firstTarget("Dwarf", others, seed));
    expect(fallback).toBe(expected === "c" ? "a" : "b");
  }
  expect(new Set(Array.from({length: 100}, (_,i) => firstTarget("Dwarf",all,i+1))).size).toBe(2);
});

test("a second warrior can switch targets in the same tick after the hated enemy falls", () => {
  const attacker = side("a", fighter("first","Dwarf",300), fighter("second","Dwarf",300));
  const defender = side("b", fighter("other","Elf"), fighter("preferred","Orc"));
  const result = simulateBattle({ attacker, defender, seed: 2, modelCode: model.code }, model);
  const targets = result.logEvents.flatMap(e => "defenderName" in e ? [e.defenderName] : []);
  expect(targets.slice(0,2)).toEqual(["preferred","other"]);
  expect(result.actionCount).toBe(2);
});

test("the batch engine prioritizes the same enemy as the logged combat", () => {
  // With one fast action before the orc acts, an attack on the elf would be fatal.
  const attacker = side("a", fighter("dwarf","Dwarf",151));
  const defender = side("b", fighter("elf","Elf"), fighter("orc","Orc",150));
  for (let seed = 1; seed <= 100; seed++) {
    const result = simulateBattle({attacker,defender,seed,modelCode:model.code},model);
    expect(simulateV2Outcome(attacker,defender,seed)).toBe(result.outcome);
  }
});

function sequence(enemies: WarriorSnapshot[], seed = 1, secondActor = false) {
  const actors = [fighter("one", "Dwarf", 300)];
  if (secondActor) actors.push(fighter("two", "Dwarf", 300));
  for (const actor of actors) actor.stats.damage = 2;
  const attacker = side("a", ...actors);
  const defender = side("b", ...enemies);
  const result = simulateBattle({ attacker, defender, seed, modelCode: model.code }, model);
  return result.logEvents.flatMap(e => "defenderName" in e
    ? [{ actor: e.attackerName, target: e.defenderName, type: e.type }] : []);
}

function tank(id: string, race: Race) {
  const enemy = fighter(id, race);
  enemy.stats.defense = 10000;
  return enemy;
}

test("each warrior separately avoids its last miss or zero damage for one action", () => {
  const enemies = [tank("a","Elf"), tank("b","Human")];
  const actions = sequence(enemies, 1, true);
  expect(actions.some(e => e.type === "miss")).toBe(true);
  expect(actions.some(e => e.type === "zero_damage")).toBe(true);
  for (const name of ["one","two"]) {
    const own = actions.filter(e => e.actor === name);
    expect(own.length).toBeGreaterThan(3);
    for (let i = 1; i < own.length; i++) expect(own[i]!.target).not.toBe(own[i-1]!.target);
  }
});

test("two hated enemies alternate after failures even with an easier third target", () => {
  const actions = sequence([tank("first","Orc"), fighter("easy","Elf"), tank("second","Orc")]);
  expect(actions.length).toBeGreaterThan(3);
  for (const [i, action] of actions.entries()) {
    expect(action.target).not.toBe("easy");
    if (i) expect(action.target).not.toBe(actions[i-1]!.target);
  }
});

test("failed hits never exclude the only preferred or only living enemy", () => {
  const orc = tank("only","Orc");
  for (const enemies of [[orc,fighter("other","Elf")], [tank("only","Elf")]]) {
    const actions = sequence(enemies);
    expect(actions.length).toBeGreaterThan(3);
    expect(actions.every(e => e.target === "only")).toBe(true);
  }
});

test("after dealing damage the actor can repeat a hit or return to the previous tank", () => {
  const next = new Set<string>();
  for (let seed = 1; seed <= 50; seed++) {
    const actions = sequence([tank("tank","Human"),fighter("soft","Elf")], seed);
    if (actions[0]!.target === "tank" && actions[1]!.type === "normal_hit")
      next.add(actions[2]!.target);
  }
  expect(next).toEqual(new Set(["tank","soft"]));
});

test("batch and logged combat agree after repeated failures and eliminations", () => {
  const a = side("a", fighter("a1","Dwarf",30),fighter("a2","Dwarf",25));
  const b = side("b", fighter("b1","Orc",32),fighter("b2","Orc",21),fighter("b3","Elf",10));
  for (const w of [...a.warriors,...b.warriors]) {
    w.stats.accuracy = 3;
    w.stats.damage = 25;
  }
  b.warriors[0]!.stats.defense = 1500;
  for (let seed = 1; seed <= 100; seed++) {
    const result = simulateBattle({attacker:a,defender:b,seed,modelCode:model.code},model);
    expect(simulateV2Outcome(a,b,seed)).toBe(result.outcome);
  }
});
