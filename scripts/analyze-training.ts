import { createWarriorFromTemplate, getWarriorTemplateById, ORIGINAL_WARRIOR_CATALOG } from "../src/combat/catalog.ts";
import { simulateBattle } from "../src/combat/engine.ts";
import { buildV2Model } from "../src/combat/models.ts";
import type { StatLine, WarriorTemplate } from "../src/combat/types.ts";

type Curve = "linear" | "log";
const model = buildV2Model();

// Only the starting HP values 13 and 20 are visible in source logs.
// Their positions and all other stats are calibration hypotheses.
export function trainerStats(level: number, curve: Curve): StatLine {
  if (!Number.isSafeInteger(level) || level < 1) throw new Error("Expected a positive trainer level");
  if (level === 1) return { hp: 13, damage: 4, defense: 3, accuracy: 3, agility: 3, speed: 2 };
  if (level === 2) return { hp: 16, damage: 4, defense: 3, accuracy: 4, agility: 3, speed: 3 };
  // Both curves share levels 1–3 and reach the same reference stats at 50.
  const progress = (level - 3) / 47;
  const t = curve === "linear" ? progress : Math.log1p(progress) / Math.LN2;
  const stat = (base: number, end: number) => Math.round(base + (end - base) * t);
  return {
    hp: stat(20, 359), damage: stat(4, 78), defense: stat(4, 77),
    accuracy: stat(4, 90), agility: stat(4, 77), speed: stat(3, 77),
  };
}

export function duel(unit: WarriorTemplate, trainerLevel: number, curve: Curve, seed: number) {
  const level = unit.unlockLordLevel;
  const trainee = createWarriorFromTemplate(unit, "trainee", unit.className);
  // Matching the race tag suppresses hatred in both directions. Stats are universal.
  const trainer = { id: "trainer", name: "Trainer", race: unit.race, stats: trainerStats(trainerLevel, curve) };
  return simulateBattle({
    seed, modelCode: model.code,
    attacker: { lordId: "a", lordName: "Lord", level, warriors: [trainee] },
    defender: { lordId: "b", lordName: "Arena", level, warriors: [trainer] },
  }, model);
}

if (import.meta.main) {
  const units = ["elf-slave", "scrawny-goblin", "wretched-orc", "dwarf-slave", "human-wretch", "human-knight", "elf-lord", "orc-warlord", "goblin-lord",
    "human-assassin", "dwarf-berserker"].map(getWarriorTemplateById);
  const originals = ORIGINAL_WARRIOR_CATALOG.filter(t => t.unlockLordLevel === 1 || t.id === "human-assassin");
  const results = [];
  for (const unit of [...units, ...originals]) {
    for (const curve of ["linear", "log"] as const) {
      for (const level of [1, 2, 3, 4, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]) {
        let wins = 0, draws = 0, actions = 0;
        for (let seed = 6001; seed <= 7000; seed++) {
          const result = duel(unit, level, curve, seed);
          wins += Number(result.outcome === "attacker_win");
          draws += Number(result.outcome === "draw");
          actions += result.actionCount;
        }
        results.push({ unit: originals.includes(unit) ? "original-" + unit.id : unit.id, curve, level,
          wins, draws, losses: 1000 - wins - draws, meanActions: actions / 1000 });
      }
    }
  }
  console.log(JSON.stringify(results, null, 2));
}
