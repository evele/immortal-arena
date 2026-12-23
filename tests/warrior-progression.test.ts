import { expect, test } from "bun:test";
import { getWarriorTemplateById } from "../src/combat/catalog.ts";
import { grant, recruit, shareVictory, trainedStats, trainingReward } from "../scripts/warrior-progression.ts";

const starter = () => recruit(getWarriorTemplateById("human-wretch"));

test("one pool for all survivors, with overflow across personal levels", () => {
  const team = [starter(), starter(), starter(), starter()];
  shareVictory(team.slice(1), 1500, 0);
  expect(team.map(w => [w.level, w.xp])).toEqual([[1,0],[2,500],[2,500],[2,500]]);
  shareVictory([team[0]!], 1500, 0);
  expect(team[0]).toMatchObject({ level: 3, pvpXP: 1500, trainingXP: 0 });
});

test("rotating integer remainders preserve the total", () => {
  const team = Array.from({length: 7}, starter);
  for (let i = 0; i < 7; i++) shareVictory(team, 1500, i * 1500);
  expect(team.map(w => w.xp)).toEqual(Array(7).fill(1500));
});

test("training rewards use the cap and share cumulative XP with PvP", () => {
  const unit = starter();
  expect(trainingReward(1, 50, "attacker_win")).toBe(150);
  expect(trainingReward(1, 1, "draw")).toBe(7);
  expect(trainingReward(1, 1, "defender_win")).toBe(0);
  for (let i = 0; i < 18; i++) grant(unit, trainingReward(1, 1, "attacker_win"), "trainingXP");
  expect(unit.level).toBe(1);
  shareVictory([unit], 30, 0);
  expect(unit.level).toBe(2);
  expect(trainedStats(unit, "balanced").hp).toBe(22);
  expect(unit.template.stats.hp).toBe(18);
});

test("tiered victories depend on personal level, including both boundaries", () => {
  for (const [level, wins] of [[1,20], [49,20], [50,25], [74,25], [75,30], [100,30]] as const) {
    const unit = starter();
    grant(unit, 150 * (level - 1) * level, "pvpXP");
    const reward = trainingReward(level, level, "attacker_win", true);
    grant(unit, reward * (wins - 1), "trainingXP");
    expect(unit.level).toBe(level);
    grant(unit, reward, "trainingXP");
    expect(unit.level).toBe(level + 1);
    expect(unit.xp).toBe(150 * level * (level + 1));
  }
  expect(trainingReward(49, 75, "attacker_win", true)).toBe(1125);
  expect(trainingReward(75, 49, "draw", true)).toBe(245);
  expect(trainingReward(75, 75, "attacker_win")).toBe(1125);
});

test("warrior rotations spend exactly one point per gained level and keep prior assignments", async () => {
  const { allocation, rotations } = await import("../scripts/warrior-progression.ts");
  expect(allocation(15, "balanced")).toEqual({ hp:3, damage:3, defense:2, accuracy:2, agility:2, speed:2 });
  expect(allocation(15, "damageSpeed")).toMatchObject({damage:7, speed:7});
  expect(allocation(15, "accuracy").accuracy).toBe(14);
  for (const plan of Object.keys(rotations) as (keyof typeof rotations)[]) {
    for (let level = 1; level <= 100; level++) {
      const points = Object.values(allocation(level, plan));
      const next = Object.values(allocation(level + 1, plan));
      expect(points.reduce((a,b) => a + b, 0)).toBe(level - 1);
      expect(next.every((v,i) => v >= points[i]!)).toBe(true);
    }
  }
});

test("one HP point adds four and all other points add one regardless of base or gear", () => {
  for (const id of ["human-wretch", "human-assassin", "dwarf-berserker"]) {
    const unit = recruit(getWarriorTemplateById(id));
    const base = { ...unit.template.stats, damage: 10 };
    unit.template = { ...unit.template, stats: base };
    unit.level = 2;
    expect(trainedStats(unit, "damage").damage).toBe(11);
    expect(trainedStats(unit, "hp").hp).toBe(base.hp + 4);
    unit.level = 7;
    const gear = { hp: 0, damage: 13, defense: 1, accuracy: 2, agility: 0, speed: 3 };
    expect(trainedStats(unit, "balanced", gear)).toEqual({
      hp: base.hp + 4, damage: 24, defense: base.defense + 2,
      accuracy: base.accuracy + 3, agility: base.agility + 1, speed: base.speed + 4,
    });
    unit.level = 101;
    expect(trainedStats(unit, "damage").damage).toBe(110);
    expect(trainedStats(unit, "hp").hp).toBe(base.hp + 400);
  }
});
