import { simulateBattle } from "../src/combat/engine.ts";
import { summarizeScenarioResults, buildSeedList } from "../src/combat/metrics.ts";
import { buildCombatModel } from "../src/combat/models.ts";
import { resolveScenario } from "../src/combat/scenarios/index.ts";

function parseArgs(argv: string[]): Record<string, string | boolean> {
  const args: Record<string, string | boolean> = {};

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index]!;
    if (!token.startsWith("--")) {
      continue;
    }

    const key = token.slice(2);
    const next = argv[index + 1];
    if (!next || next.startsWith("--")) {
      args[key] = true;
      continue;
    }

    args[key] = next;
    index += 1;
  }

  return args;
}

const args = parseArgs(process.argv.slice(2));
const modelCode = String(args.model ?? "ACDFPIKMN");
const scales = String(args.scales ?? "10,20,30,40,50")
  .split(",")
  .map((value) => Number(value.trim()))
  .filter((value) => Number.isFinite(value) && value > 0);
const seeds = buildSeedList(Number(args.seeds ?? 1000), Number(args.start ?? 1));
const scenario = resolveScenario({
  ...(typeof args.scenario === "string" ? { scenarioId: args.scenario } : {}),
  ...(typeof args["attacker-class"] === "string" ? { attackerClassName: args["attacker-class"] } : {}),
  ...(typeof args["defender-class"] === "string" ? { defenderClassName: args["defender-class"] } : {}),
  ...(typeof args["attacker-race"] === "string" ? { attackerRace: args["attacker-race"] as never } : {}),
  ...(typeof args["defender-race"] === "string" ? { defenderRace: args["defender-race"] as never } : {}),
  ...(typeof args["lord-level"] === "string" ? { lordLevel: Number(args["lord-level"]) } : {}),
});
const baseModel = buildCombatModel(modelCode);

if (baseModel.defenseResolution !== "P") {
  throw new Error("Defense-scale sweeps require a model with proportional Defense (P).");
}

console.log(`Diminishing-Defense scale sweep: ${scenario.id}; seeds=${seeds.length}`);
console.table(
  scales.map((diminishingDefenseScale) => {
    const model = { ...baseModel, diminishingDefenseScale };
    const results = seeds.map((seed) =>
      simulateBattle(
        {
          modelCode: baseModel.code,
          seed,
          attacker: scenario.attacker,
          defender: scenario.defender,
        },
        model,
      ),
    );
    const aggregate = summarizeScenarioResults(scenario.id, baseModel.code, seeds, results);

    return {
      K: diminishingDefenseScale,
      attackerWins: aggregate.attackerWins,
      defenderWins: aggregate.defenderWins,
      draws: aggregate.draws,
      attackerPointRate: Number(((aggregate.attackerWins + aggregate.draws * 0.5) / aggregate.runs).toFixed(3)),
      averageActions: Number(aggregate.averageActions.toFixed(2)),
      averageDamagePerHit: Number(aggregate.averageDamagePerLandedHit.toFixed(2)),
    };
  }),
);
