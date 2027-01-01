import { getStrongestUnlockedTemplateForRace } from "../src/combat/catalog.ts";
import { simulateV2Outcome } from "../src/combat/engine.ts";
import type { Race, WarriorTemplate } from "../src/combat/types.ts";
import { inventory, outfit, readMarket } from "./equipment.ts";
import { grant, personalThreshold, recruit, rotations, train, trainedStats } from "./warrior-progression.ts";

const market = readMarket(await Bun.file("docs/items-and-equipment.md").text());
type Plan = keyof typeof rotations;
const plans = Object.keys(rotations) as Plan[];
const runs = 100;
const days = 15;
const fixed = process.argv.includes("--fixed-veteran");
const rich = process.argv.includes("--25000");
const sessions = Number(process.argv[2] ?? 5);
if (!Number.isSafeInteger(sessions) || sessions < 1) throw new Error("Expected daily sessions as first argument");

function history(template: WarriorTemplate, lord: number, plan: Plan, keep: boolean, cash: number, armed: boolean, run: number) {
  const unit = recruit(template);
  const bag = inventory("mixed");
  if (keep) grant(unit, personalThreshold(14), "trainingXP");
  const id = template.id;
  const snapshots = [];
  for (let day = 0; day <= days; day++) {
    if (day > 0) {
      cash += 50;
      if (!keep || !fixed) {
        for (let i = 0; i < sessions; i++) {
          const seed = 100000 + (run * days + day - 1) * sessions + i;
          train(unit, lord, plan, seed, false, armed ? unit.equipment : undefined);
        }
      }
    }
    cash -= outfit(market, bag, [unit], cash);
    const stats = trainedStats(unit, plan, unit.equipment);
    snapshots.push({ personal: unit.level, team: { lordId: id, lordName: id, level: lord,
      warriors: [{ id, name: id, stats, race: template.race, matchup: unit.matchup }] } });
  }
  return snapshots;
}

function measure(race: Race, armed: boolean) {
  const lord = race === "Dwarf" ? 25 : 20;
  const previous = getStrongestUnlockedTemplateForRace(race, lord - 1);
  const next = getStrongestUnlockedTemplateForRace(race, lord);
  const cash = rich ? 25000 : next.cost + 400;
  const cells = plans.flatMap((veteran,v) => plans.map((recruit,r) => ({
    veteran, recruit, v, r, daily: Array.from({ length: days + 1 }, () =>
      ({ wins: 0, draws: 0, veteranLevel: 0, recruitLevel: 0 })),
  })));
  for (let run = 0; run < runs; run++) {
    const old = plans.map(plan => history(previous, lord, plan, true, cash, armed, run));
    const fresh = plans.map(plan => history(next, lord, plan, false, cash - next.cost, armed, run));
    for (const cell of cells) {
      for (const [day, tally] of cell.daily.entries()) {
        const a = old[cell.v]![day]!, b = fresh[cell.r]![day]!;
        tally.veteranLevel += a.personal;
        tally.recruitLevel += b.personal;
        const seed = 2000000 + run * (days + 1) + day;
        for (const attack of [true,false]) {
          const result = attack ? simulateV2Outcome(b.team,a.team,seed) : simulateV2Outcome(a.team,b.team,seed);
          tally.wins += Number(result === (attack ? "attacker_win" : "defender_win"));
          tally.draws += Number(result === "draw");
        }
      }
    }
  }
  return { race, lord, cash, armed, cells };
}

const scenarios = [];
for (const armed of [false,true]) {
  for (const race of ["Human","Orc","Elf","Goblin","Dwarf"] as const) scenarios.push(measure(race, armed));
}
console.log(JSON.stringify({ sessions, fixed, rich, runs, scenarios }));
