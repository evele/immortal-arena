import { STARTING_GOLD } from "../src/economy.ts";
import { getStrongestUnlockedTemplateForRace } from "../src/combat/catalog.ts";
import type { StatLine } from "../src/combat/types.ts";
import { recruit, train } from "./warrior-progression.ts";

export function payoutsNeeded(start: number, warrior: number, item: number) {
  return Math.max(0, Math.ceil((warrior + item - start) / 50));
}

// Read the benchmark from the existing source table so price and bonuses stay together.
export function readHammer(document: string) {
  const catalog = document.split("## Source Item Catalog")[1]?.split("## Special Non-Market")[0];
  const row = catalog?.split("\n").find(line => line.startsWith("| Hammer |"))?.split("|").map(s => s.trim());
  if (!row || row[2] !== "1" || row[3] !== "Weapon") throw new Error("Missing starter Hammer");
  const bonuses: StatLine = { hp: 0, damage: Number(row[6]), defense: Number(row[7]),
    accuracy: Number(row[8]), agility: Number(row[9]), speed: Number(row[10]) };
  const cost = Number(row[5]);
  if (![cost, ...Object.values(bonuses)].every(Number.isSafeInteger)) throw new Error("Invalid Hammer data");
  return { cost, bonuses, eligible: row[12]!.split(", ") };
}

if (import.meta.main) {
  const hammer = readHammer(await Bun.file("docs/items-and-equipment.md").text());
  const runs = 1000;
  const results = [];
  for (const race of ["Human", "Elf", "Orc", "Goblin", "Dwarf"] as const) {
    if (!hammer.eligible.includes(race)) throw new Error("Hammer unavailable to " + race);
    const starter = getStrongestUnlockedTemplateForRace(race, 1);
    for (const gold of [720, STARTING_GOLD]) {
      const payouts = payoutsNeeded(gold, starter.cost, hammer.cost);
      for (const armed of [false, true]) {
        let xp = 0, wins = 0, levelUps = 0;
        for (let run = 0; run < runs; run++) {
          const unit = recruit(starter);
          for (let i = 0; i < 20; i++) {
            const gear = armed && Math.floor(i / 5) >= payouts ? hammer.bonuses : undefined;
            const result = train(unit, 1, "balanced", 6001 + run * 20 + i, false, gear);
            wins += Number(result === "attacker_win");
          }
          xp += unit.xp;
          levelUps += Number(unit.level >= 2);
        }
        results.push({ race, gold, payouts, armed, meanXP: xp / runs, wins, levelUps, runs });
      }
    }
  }
  console.log(JSON.stringify(results, null, 2));
}
