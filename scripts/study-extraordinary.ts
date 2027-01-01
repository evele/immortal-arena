import { getStrongestUnlockedTemplateForRace } from "../src/combat/catalog.ts";
import { simulateV2Outcome } from "../src/combat/engine.ts";
import type { DamageType, StatLine } from "../src/combat/types.ts";
import { outfit, inventory, readMarket } from "./equipment.ts";
import { races } from "./simulate-season.ts";
import { recruit, trainedStats } from "./warrior-progression.ts";

const text = await Bun.file("docs/items-and-equipment.md").text();
const market = readMarket(text);
const rows = text.split("## Special Non-Market Item Source")[1]!.split("\n").filter(s => s.includes("| Weapon |"));
const damageTypes: Record<string, DamageType> = {
  Axe: "SLASHING", Sword: "SLASHING", Polearm: "PIERCING", Ranged: "PIERCING", Staff: "BASHING",
};
type Replacement = { slot: number; stats: StatLine; type: DamageType };

function team(level: number, id: string, replacement?: Replacement) {
  const warriors = races.map((race, i) => {
    const template = getStrongestUnlockedTemplateForRace(race, level);
    const unit = recruit(template);
    unit.level = level;
    const bag = inventory("veterans");
    outfit(market, bag, [unit], Infinity);
    const gear = unit.equipment!;
    if (replacement?.slot === i) {
      const weapon = [...bag.copies.keys()].find(item => item.slot === "Weapon")!;
      for (const key of Object.keys(gear) as (keyof StatLine)[]) {
        gear[key] += replacement.stats[key] - weapon.stats[key];
      }
      unit.matchup.weapon = replacement.type;
    }
    return { id: id + i, name: template.className, race, matchup: unit.matchup,
      stats: trainedStats(unit, "balanced", gear) };
  });
  return { lordId: id, lordName: id, level, warriors };
}

// Eligibility is unknown. Give each race the replacement in turn, one per army.
for (const line of rows) {
  const cols = line.split("|").map(s => s.trim());
  const level = Number(cols[2]);
  const type = damageTypes[cols[4]!]!;
  const stats = { hp: 0, damage: +cols[6]!, defense: +cols[7]!, accuracy: +cols[8]!, agility: +cols[9]!, speed: +cols[10]! };
  if (!type || !Object.values(stats).every(Number.isInteger)) throw new Error(line);
  const defender = team(level, "b");
  const results = [];
  for (let slot = -1; slot < races.length; slot++) {
    const attacker = team(level, "a", { slot, type, stats });
    let wins = 0, draws = 0;
    for (let seed = 1; seed <= 2000; seed++) {
      const outcome = simulateV2Outcome(attacker, defender, seed);
      if (outcome === "attacker_win") wins++;
      if (outcome === "draw") draws++;
    }
    results.push({ carrier: races[slot] ?? "control", wins, draws });
  }
  console.log(JSON.stringify({ weapon: cols[1], level, results }));
}
