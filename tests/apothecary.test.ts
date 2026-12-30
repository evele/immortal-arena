import { expect, test } from "bun:test";
import { opening, treatment } from "../scripts/study-apothecary.ts";
import { Infirmary, ledger, loginTimes } from "../scripts/season-recovery.ts";
import { SeededRng } from "../src/combat/random.ts";
import { nextTrainer, recruit, train, trainingPayout } from "../scripts/warrior-progression.ts";
import { getWarriorTemplateById } from "../src/combat/catalog.ts";

test("training pays only wins, rounding XP and respecting fractional revival ceilings", () => {
  expect(trainingPayout(19, "attacker_win", 20, 10)).toBe(4);
  expect(trainingPayout(19, "attacker_win", 20, 2.5)).toBe(2);
  expect(trainingPayout(19, "draw", 20, 10)).toBe(0);
  expect(trainingPayout(19, "defender_win", 20, 10)).toBe(0);
});

test("an easy win advances immediately unless the trainer missed unusually often", () => {
  expect(nextTrainer(3, "attacker_win", 0.8, 4, 1)).toBe(4);
  expect(nextTrainer(3, "attacker_win", 0.8, 4, 3)).toBe(3);
  expect(nextTrainer(3, "attacker_win", 0.75, 4, 1)).toBe(3);
  expect(nextTrainer(3, "attacker_win", 0.25, 4, 1)).toBe(2);
  expect(nextTrainer(3, "draw", 0.9, 10, 5)).toBe(2);
  expect(nextTrainer(1, "defender_win", 0, 1, 0)).toBe(1);
});

test("return visits respect the daily reset and savers pay only on their final visit", () => {
  const clock = new SeededRng(1001);
  expect(loginTimes(clock, 1380, 3)).toHaveLength(1);
  const times = loginTimes(clock, 720, 3);
  expect(times).toHaveLength(3);
  const unit = recruit(getWarriorTemplateById("human-wretch"));
  const clinic = new Infirmary({ interval: 15, hpPerGold: 4, policy: "saver" });
  const log = ledger(), lord = { gold: 10 };
  times.forEach((t,i) => {
    clinic.advance(t);
    expect(clinic.hp(unit, 18)).toBe(18);
    clinic.damage(unit, 18, "pvp");
    expect(clinic.prepare(unit, 18, lord, log, "pvp", i === 2)).toBe(i === 2 ? 18 : 0);
  });
  expect(lord.gold).toBe(5);
});

test("PvP-only stage ignores new training damage without erasing defense wounds", () => {
  const unit = recruit(getWarriorTemplateById("human-wretch"));
  for (const trainingDamage of [false, true]) {
    const clinic = new Infirmary({ interval: 15, hpPerGold: 4, policy: "wait", trainingDamage });
    const lord = { gold: 750 };
    clinic.advance(8);
    clinic.damage(unit, 10, "pvp");
    expect(clinic.prepare(unit, 18, lord, ledger(), "training")).toBe(8);
    clinic.damage(unit, 8, "training");
    expect(clinic.prepare(unit, 18, lord, ledger(), "pvp")).toBe(trainingDamage ? 0 : 8);
    clinic.advance(15);
    expect(clinic.hp(unit, 18)).toBe(18);
    expect(lord.gold).toBe(750);
  }
});

test("mixed care retains training damage and bills mixed wounds once before PvP", () => {
  const clinic = new Infirmary({ interval: 15, hpPerGold: 4, policy: "mixed" });
  const unit = recruit(getWarriorTemplateById("human-wretch"));
  const log = ledger();
  const lord = { gold: 3 };
  clinic.advance(14);
  clinic.damage(unit, 5, "training");
  expect(clinic.prepare(unit, 18, lord, log, "training")).toBe(13);
  clinic.damage(unit, 6, "pvp");
  expect(clinic.prepare(unit, 18, lord, log, "pvp")).toBe(18);
  expect([lord.gold, log.trainingGold, log.pvpGold]).toEqual([0, 1, 2]);
  clinic.damage(unit, 18, "pvp");
  expect(clinic.prepare(unit, 18, lord, log, "training")).toBe(0);
  expect(log.short).toBe(1);
  expect(clinic.hp(recruit(unit.template), 18)).toBe(18);
  clinic.advance(15);
  expect(clinic.hp(unit, 18)).toBe(18);
  expect(lord.gold).toBe(0);
});

test("training at one HP can end in defeat and cannot resume at zero", () => {
  const unit = recruit(getWarriorTemplateById("human-wretch"));
  const health = { currentHp: 1, remaining: new Map<string, number>() };
  unit.trainer = 10;
  expect(train(unit, 1, "balanced", 1001, false, undefined, health)).toBe("defender_win");
  expect(health.remaining.has("a")).toBe(false);
  health.currentHp = 0;
  expect(() => train(unit, 1, "balanced", 1001, false, undefined, health)).toThrow("Fallen");
  expect(unit.sessions).toBe(1);
});

test("experimental tariff rounds once per warrior and never charges for a failed heal", () => {
  expect(treatment(5, 18, 7, "full", 2)).toEqual({ hp: 18, cost: 7 });
  expect(treatment(5, 18, 6, "full", 2)).toEqual({ hp: 5, cost: 0 });
  expect(treatment(18, 18, 6, "full", 2)).toEqual({ hp: 18, cost: 0 });
  expect(treatment(5, 18, 20, "revive", 2)).toEqual({ hp: 5, cost: 0 });
  expect(treatment(0, 18, 9, "revive", 2)).toEqual({ hp: 18, cost: 9 });
  expect(treatment(0, 18, 9, "wait", 2)).toEqual({ hp: 0, cost: 0 });
});

test("opening sessions account for all five opportunities and gold", () => {
  const trial = { world: "active", interval: 15, start: 720, policy: "full", hpPerGold: 2 } as const;
  const players = opening(1001, trial);
  expect(opening(1001, trial)).toEqual(players);
  for (const p of players) {
    expect(p.attacks + p.dead + p.noTarget).toBe(5);
    expect(p.gold).toBeGreaterThanOrEqual(0);
    expect(p.hp).toBeGreaterThanOrEqual(0);
    expect(p.hp).toBeLessThanOrEqual(p.max);
  }
  expect(players[0]!.gold).toBe(players[0]!.earned - players[0]!.spent);
});

test("heal all charges nothing when short and rounds each warrior separately", () => {
  const clinic = new Infirmary({ interval: 15, hpPerGold: 2, policy: "full" });
  const units = [recruit(getWarriorTemplateById("human-wretch")), recruit(getWarriorTemplateById("human-wretch"))];
  const warriors = units.map(() => ({stats:{hp: 17}}));
  clinic.damage(units[0]!, 17, "pvp");
  clinic.damage(units[1]!, 3, "training");
  const lord = { gold: 10 }, log = ledger();
  clinic.prepareArmy(units, warriors, lord, log);
  expect(units.map(u => clinic.hp(u,17))).toEqual([0,14]);
  expect([lord.gold,log.short,log.pvpGold,log.trainingGold]).toEqual([10,1,0,0]);
  lord.gold = 11;
  clinic.prepareArmy(units, warriors, lord, log);
  expect(units.map(u => clinic.hp(u,17))).toEqual([17,17]);
  expect([lord.gold,log.short,log.pvpGold,log.trainingGold]).toEqual([0,1,9,2]);
});
