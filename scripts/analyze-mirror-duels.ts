import { getV1Template } from "../src/combat/catalog.ts";
import { createWarriorFromTemplate, WARRIOR_CATALOG } from "../src/combat/catalog.ts";
import { simulateBattle } from "../src/combat/engine.ts";
import type { CombatModel, WarriorTemplate } from "../src/combat/types.ts";
import { hitModels, withV2Limit } from "./hit-models.ts";

const useV2 = !process.argv.includes("--balance-v1");
const scaled = useV2 && !process.argv.includes("--legacy-limit");
const games = 500;

function measure(unit: WarriorTemplate, model: CombatModel) {
  const side = (id: string) => ({
    lordId: id, lordName: id, level: unit.unlockLordLevel,
    warriors: [createWarriorFromTemplate(unit, id, unit.className)],
  });
  const attacker = side("a");
  const defender = side("b");
  let hits = 0;
  let actions = 0;
  let draws = 0;
  let wins = 0;
  for (let seed = 4001; seed < 4001 + games; seed++) {
    const result = simulateBattle({ attacker, defender, seed, modelCode: model.code }, model);
    hits += result.metrics.landedHits;
    actions += result.actionCount;
    if (result.outcome === "draw") draws++;
    if (result.outcome === "attacker_win") wins++;
  }
  return {
    warrior: unit.className, level: unit.unlockLordLevel,
    hitPct: +(100 * hits / actions).toFixed(1),
    meanActions: +(actions / games).toFixed(1),
    draws, attackerPointPct: +(100 * (wins + draws / 2) / games).toFixed(1),
  };
}

const models = useV2 ? { "V2 intermediate": scaled ? withV2Limit(hitModels.intermediate) : hitModels.intermediate } : hitModels;
for (const [name, model] of Object.entries(models)) {
  console.log(name);
  console.table(WARRIOR_CATALOG.map((unit) => measure(useV2 ? unit : getV1Template(unit), model)));
}
