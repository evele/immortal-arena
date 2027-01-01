import { expect, test } from "bun:test";
import { getWarriorTemplateById } from "../src/combat/catalog.ts";
import { chooseTrainee, grant, recruit, sharePvpXP, trainedStats, trainingReward, trainingPercent, trainingStats, train } from "../scripts/warrior-progression.ts";

const starter = () => recruit(getWarriorTemplateById("human-wretch"));

test("experimental training fatigue starts after ten and never alters permanent stats or HP", () => {
  const attempts = [10, 11, 20, 21, 41, 81, 90, 500];
  expect(attempts.map(n => trainingPercent("steps", n))).toEqual([100,90,90,80,60,20,20,20]);
  expect(attempts.map(n => trainingPercent("gradual20", n))).toEqual([100,99,90,89,69,29,20,20]);
  expect(attempts.map(n => trainingPercent("gradual", n))).toEqual([100,99,90,89,69,29,20,0]);
  expect(attempts.map(n => trainingPercent("rewards", n))).toEqual([100,75,75,50,10,10,10,10]);
  const stats = trainedStats(starter(), "balanced");
  const before = { ...stats };
  const tired = trainingStats(stats, 20);
  expect(tired.hp).toBe(before.hp);
  expect(tired.speed).toBeGreaterThanOrEqual(1);
  expect(tired.damage).toBeLessThan(before.damage);
  expect(stats).toEqual(before);
});

test("rotation uses next-attempt performance, including the 80% and exhaustion boundaries", () => {
  const first = starter(), second = starter();
  const queue = [first, second];
  const used = new Map([[first, 29], [second, 0]]);
  expect(chooseTrainee(queue, used, "balanced")).toBe(first);
  expect(chooseTrainee(queue, used, "efficient")).toBe(second);
  used.set(first, 30);
  expect(chooseTrainee(queue, used, "balanced")).toBe(second);
  expect(chooseTrainee(queue, used, "specialist")).toBe(first);
  used.set(first, 108);
  used.set(second, 45);
  expect(chooseTrainee(queue, used, "specialist")).toBe(first);
  expect(chooseTrainee(queue, used, "balanced")).toBe(second);
  used.set(first, 109);
  expect(chooseTrainee(queue, used, "specialist")).toBe(second);
  used.set(second, 109);
  expect(chooseTrainee(queue, used, "efficient")).toBeUndefined();
  expect(() => train(first, 1, "balanced", 42, false, undefined, undefined, false, undefined, undefined, "gradual", 110)).toThrow();
  expect(first.sessions).toBe(0);
});

test("reward-only penalties preserve the fight; physical penalties preserve XP on a win", () => {
  const run = (mode: "steps" | "rewards" | undefined) => {
    const unit = recruit(getWarriorTemplateById("dwarf-berserker"));
    unit.trainer = 10;
    const remaining = new Map<string, number>();
    const outcome = train(unit, 55, "balanced", 13, false, undefined,
      { currentHp: 500, remaining }, false, undefined, undefined, mode, 11);
    return { outcome, remaining, xp: unit.trainingXP };
  };
  const control = run(undefined);
  expect(control.outcome).toBe("attacker_win");
  expect(run("rewards")).toEqual({ ...control, xp: 112 });
  expect(run("steps").xp).toBe(150);
});

test("one pool for all survivors, with overflow across personal levels", () => {
  const team = [starter(), starter(), starter(), starter()];
  sharePvpXP(team.slice(1), 1500, 0);
  expect(team.map(w => [w.level, w.xp])).toEqual([[1,0],[2,500],[2,500],[2,500]]);
  sharePvpXP([team[0]!], 1500, 0);
  expect(team[0]).toMatchObject({ level: 4, pvpXP: 1500, trainingXP: 0 });
});

test("rotating integer remainders preserve the total", () => {
  const team = Array.from({length: 7}, starter);
  for (let i = 0; i < 7; i++) sharePvpXP(team, 1500, i * 1500);
  expect(team.map(w => w.xp)).toEqual(Array(7).fill(1500));
});

test("training rewards use the cap and share cumulative XP with PvP", () => {
  const unit = starter();
  expect(trainingReward(1, 50, "attacker_win")).toBe(150);
  expect(trainingReward(1, 1, "draw")).toBe(7);
  expect(trainingReward(1, 1, "defender_win")).toBe(0);
  for (let i = 0; i < 18; i++) grant(unit, trainingReward(1, 1, "attacker_win"), "trainingXP");
  expect(unit.level).toBe(1);
  sharePvpXP([unit], 30, 0);
  expect(unit.level).toBe(2);
  expect(trainedStats(unit, "balanced").hp).toBe(22);
  expect(unit.template.stats.hp).toBe(18);
});

test("the default quadratic progression combines training and PvP without losing overflow", () => {
  const unit = starter();
  grant(unit, 735, "trainingXP");
  expect(unit.level).toBe(2);
  sharePvpXP([unit], 1, 0);
  expect(unit.level).toBe(3);
  grant(unit, 1003133 - unit.xp, "pvpXP");
  expect(unit.level).toBe(99);
  grant(unit, 2, "trainingXP");
  expect(unit).toMatchObject({ level: 100, xp: 1003135 });
});

test("tiered victories retain historical pacing under the linear control", () => {
  for (const [level, wins] of [[1,20], [49,20], [50,25], [74,25], [75,30], [100,30]] as const) {
    const unit = starter();
    grant(unit, 150 * (level - 1) * level, "pvpXP", "linear");
    const reward = trainingReward(level, level, "attacker_win", true);
    grant(unit, reward * (wins - 1), "trainingXP", "linear");
    expect(unit.level).toBe(level);
    grant(unit, reward, "trainingXP", "linear");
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
