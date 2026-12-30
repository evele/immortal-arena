import { expect, test } from "bun:test";
import { createWarriorFromTemplate, WARRIOR_CATALOG } from "../src/combat/catalog.ts";
import { simulateBattle, simulateV2Outcome } from "../src/combat/engine.ts";
import { buildV2Model } from "../src/combat/models.ts";
import { SeededRng } from "../src/combat/random.ts";
import { season, randomRecruit, balancedOrder, balancedOrders, assignment, battleGold, dailyTraining, expandedPlans, invest, multiplier, plans } from "../scripts/simulate-season.ts";
import { recruit, trainedStats } from "../scripts/warrior-progression.ts";

test("training locks in owned warriors at each investment, excluding empty slots and future recruits", () => {
  const l = { plan: "training", units: [1], attacks: 5, salary: 0, slots: 5, points: 1, choices: 0, training: 0, attackCredit: 0 };
  expect(dailyTraining(l)).toBe(5);
  invest(l);
  expect(dailyTraining(l)).toBe(6);
  l.units.push(2, 3);
  expect(dailyTraining(l)).toBe(6);
  l.points++;
  invest(l, { focus: true, stat: "balanced" });
  expect(dailyTraining(l)).toBe(9);
  l.units.push(4);
  expect(dailyTraining(l)).toBe(9);
});

test("seasonal bonus applies once after gear and does not accumulate on rebuild", () => {
  const unit = recruit(WARRIOR_CATALOG[0]!);
  const gear = { hp: 20, damage: 1, agility: 0, defense: 0, accuracy: 0, speed: 0 };
  const base = trainedStats(unit,"balanced",gear);
  for (let i = 0; i < 2; i++)
    expect(trainedStats(unit,"balanced",gear,{stat:"hp",percent:10})).toEqual({ ...base, hp: Math.round(base.hp * 1.1) });
  expect(trainedStats(unit,"balanced",gear)).toEqual(base);
});

test("season multipliers use defender level minus attacker level", () => {
  for (let gap = -10; gap <= -5; gap++) expect(multiplier(gap)).toBe(0.5);
  expect([-4,-2,0,2,5,10,15].map(multiplier)).toEqual([0.6,0.8,1,1.2,1.5,2,2.5]);
  const xp = Math.round(30 * 40 * multiplier(-10));
  expect(xp).toBe(600);
  expect(battleGold(xp)).toBe(300);
});

test("every eight lord points follow the selected priority, including after 25 attacks", () => {
  const expected = {
    attacks: [5,1,1,1], salary: [1,5,1,1], army: [1,1,5,1],
    training: [1,1,1,5], balanced: [2,2,2,2],
  };
  for (const plan of Object.keys(plans) as (keyof typeof plans)[]) {
    expect(plans[plan].length).toBe(8);
    for (const start of [5,24,25]) {
      const lord = { plan, units: [1], attacks: start, salary: 0, slots: 1, training: 0, choices: 0, points: 0 };
      for (let cycles = 1; cycles <= 3; cycles++) {
        for (let i = 0; i < 8; i++) {
          lord.points++;
          invest(lord);
        }
        const attackPoints = lord.attacks - start;
        expect([attackPoints,lord.salary,lord.slots-1,lord.training]).toEqual(expected[plan].map(n => n*cycles));
        expect(lord.points).toBe(0);
      }
    }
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
    const survivorIds = ["stale"];
    const hp = new Map([["stale", 10]]);
    expect(simulateV2Outcome(attacker, defender, seed, survivorIds, hp)).toBe(full.outcome);
    const expected = new Map([...attacker.warriors, ...defender.warriors]
      .map(w => [w.id, w.currentHp ?? w.stats.hp] as const));
    for (const event of full.logEvents) {
      if ("defenderHpLeft" in event) expected.set(event.defenderName, event.defenderHpLeft);
    }
    for (const [id, amount] of expected) if (!amount) expected.delete(id);
    expect(hp).toEqual(expected);
    const fallen = new Set(full.logEvents.flatMap(e => e.type === "warrior_defeat" ? [e.warriorName] : []));
    const living = attacker.warriors.filter(w => w.currentHp !== 0 && !fallen.has(w.id));
    expect(survivorIds).toEqual(full.outcome !== "defender_win" ? living.map(w => w.id) : []);
  }
  expect(outcomes.size).toBe(3);
});

test("draws and victories share the entire awarded XP pool once among surviving attackers", () => {
  const rows = season(0, 1001, "quadratic", false, false, { focus: true, stat: "balanced" },
    50, undefined, undefined, 10);
  expect(rows.some(r => r.draws > 0)).toBe(true);
  for (const row of rows) expect(row.progression!.pvpXP).toBe(row.xp);
});

test("PvP gold uses the awarded lord XP before survivor sharing, rounded down per battle", () => {
  expect(battleGold(0)).toBe(0);
  expect(battleGold(15)).toBe(7);
  expect(battleGold(30)).toBe(15);
  expect(battleGold(1500)).toBe(750);
  expect([40,50,60].map(rate => battleGold(30, rate))).toEqual([12,15,18]);
});

test("the 17-plan field retains balanced IDs, starter races and equal specialist coverage", () => {
  expect(Object.keys(expandedPlans)).toHaveLength(17);
  for (const seed of [1001,1002,1003]) {
    const roster = Array.from({length:100}, (_,id) => assignment(id,seed,true));
    roster.forEach(({plan,race},id) => {
      const old = assignment(id,seed);
      expect(plan.split("-")[0]).toBe(old.plan);
      expect(race).toBe(old.race);
    });
    for (const plan in expandedPlans) {
      const group = roster.filter(r => r.plan === plan);
      for (let race = 0; race < 5; race++)
        expect(group.filter(r => r.race === race).length).toBe(plan === "balanced" ? 4 : 1);
    }
  }
});

test("mixed priorities allocate 4/2/1/1 in the named order even beyond 25 attacks", () => {
  for (const [plan,cycle] of Object.entries(expandedPlans)) {
    if (!plan.includes("-")) continue;
    const [main,secondary] = plan.split("-");
    const lord = {plan, units:[1], attacks:25, points:8, choices:0, salary:0, slots:1, training:0};
    invest(lord);
    expect(cycle.length).toBe(8);
    const values = { attacks:lord.attacks-25, salary:lord.salary, army:lord.slots-1, training:lord.training };
    for (const [name,points] of Object.entries(values)) expect(points).toBe(name === main ? 4 : name === secondary ? 2 : 1);
  }
});

test("all 24 balanced cycles spend in order and repeat after four points", () => {
  expect(new Set(balancedOrders).size).toBe(24);
  for (const order of balancedOrders) {
    expect(order.split("").sort().join("")).toBe("ASTW");
    const lord = {plan:"balanced",units:[1],order,attacks:5,slots:1,training:0,salary:0,points:0,choices:0};
    for (let i=1; i<=8; i++) {
      lord.points++;
      invest(lord);
      const used = (order+order).slice(0,i);
      expect([lord.attacks-5,lord.salary,lord.training,lord.slots-1])
        .toEqual([..."ASTW"].map(code => used.split(code).length-1));
    }
  }
});

test("each balanced order sees every race and arrival schedule with equal founder exposure", () => {
  const appearances = new Map(balancedOrders.map(order => [order, new Set<string>()]));
  const founders = new Map<string,number>();
  for (let seed=1001; seed<=1006; seed++) for (const batch of [0,5,10]) {
    const orders = new Set<string>();
    for (let id=0; id<100; id++) {
      const {plan,race} = assignment(id,seed,true);
      if (plan !== "balanced") continue;
      const order = balancedOrder(id,seed,batch,race);
      orders.add(order);
      appearances.get(order)!.add(batch+"-"+race);
      if (!batch || id<50) founders.set(order,(founders.get(order) ?? 0)+1);
    }
    expect(orders.size).toBe(20);
  }
  for (const order of balancedOrders) {
    expect(appearances.get(order)!.size).toBe(15);
    expect(founders.get(order)).toBe(10);
  }
});

test("random shopping draws affordable race offers and only upgrades to a higher class", () => {
  const starter = WARRIOR_CATALOG.find(t => t.race === "Goblin" && t.unlockLordLevel === 1)!;
  const draw = (seed: number) => {
    const rng = new SeededRng(seed);
    return Array.from({ length: 50 }, () => randomRecruit(rng, 2, 930, starter.id)!.race);
  };
  expect(draw(17)).toEqual(draw(17));
  expect(draw(17)).not.toEqual(draw(18));
  expect(new Set(draw(17)).size).toBe(5);
  const rng = new SeededRng(17);
  expect(randomRecruit(rng, 1, 750, starter.id)).toBeUndefined();
  expect(randomRecruit(rng, 2, 899)).toBeUndefined();
  expect(randomRecruit(rng, 2, 900)!.cost).toBe(900);
  const scout = WARRIOR_CATALOG.find(t => t.race === "Elf" && t.unlockLordLevel === 7)!;
  expect(randomRecruit(rng, 8, 5000, scout.id)).toBeUndefined();
});

test("an attack point immediately raises the allowance by one at any tier", () => {
  for (const attacks of [24, 25, 26, 50, 100]) {
    const lord = { plan: "attacks", units: [1], attacks, salary: 0, slots: 1, training: 0, choices: 0, points: 1 };
    invest(lord);
    expect(lord.attacks).toBe(attacks + 1);
    expect(lord.points).toBe(0);
  }
});
