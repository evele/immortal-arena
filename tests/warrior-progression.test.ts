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
  expect(trainedStats(unit, "balanced").hp).toBe(19);
  expect(unit.template.stats.hp).toBe(18);
});
