import { getStrongestUnlockedTemplateForRace } from "../src/combat/catalog.ts";
import { simulateV2Outcome } from "../src/combat/engine.ts";
import { inventory, outfit, readMarket } from "./equipment.ts";
import { grant, personalThreshold, recruit, trainedStats } from "./warrior-progression.ts";

const market = readMarket(await Bun.file("docs/items-and-equipment.md").text());
const rows = [];
const revised = !process.argv.includes("--legacy");
for (const race of ["Human","Orc","Elf","Goblin","Dwarf"] as const) {
  const level = race === "Dwarf" ? 25 : 20;
  const previous = getStrongestUnlockedTemplateForRace(race, level - 1);
  const next = getStrongestUnlockedTemplateForRace(race, level);
  for (const cash of [0, next.cost + 400, 25000]) {
    for (const personal of [15,16]) {
      function side(keep: boolean) {
        const unit = recruit(keep ? previous : next);
        if (keep) grant(unit, personalThreshold(personal - 1), "trainingXP");
        const bag = inventory("mixed");
        const id = unit.template.id;
        const budget = keep ? cash : Math.max(0, cash - next.cost);
        outfit(market, bag, [unit], budget);
        const stats = trainedStats(unit, "balanced", unit.equipment);
        return { items: [...bag.copies.keys()].map(i => i.name), spent: bag.spent,
          team: { lordId: id, lordName: id, level, warriors: [{ id, name: id, race, stats, ...(revised ? { matchup: unit.matchup } : {}) }] } };
      }
      const a = side(true), b = side(false);
      let wins = 0, draws = 0;
      for (let seed = 1; seed <= 1000; seed++) {
        for (const attack of [true,false]) {
          const outcome = attack ? simulateV2Outcome(a.team,b.team,seed) : simulateV2Outcome(b.team,a.team,seed);
          wins += Number(outcome === (attack ? "attacker_win" : "defender_win"));
          draws += Number(outcome === "draw");
        }
      }
      rows.push({ race, lord: level, personal, cash: cash || null, veteran: previous.id, recruit: next.id,
        veteranGear: a.items, recruitGear: b.items, veteranGearCost: a.spent, recruitGearCost: b.spent,
        recruitPrice: next.cost, veteranWins: wins, draws, recruitWins: 2000 - wins - draws });
    }
  }
}
console.log(JSON.stringify(rows, null, 2));
