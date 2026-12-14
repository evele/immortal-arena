import { getV1Template } from "../src/combat/catalog.ts";
import { hitModels, withV2Limit } from "./hit-models.ts";
import {
  ORIGINAL_WARRIOR_CATALOG,
  createWarriorFromTemplate,
  getWarriorTemplateForRaceAtExactLordLevel,
  getWarriorTemplateForRaceAtTierIndex,
  getStrongestUnlockedTemplateForRace,
} from "../src/combat/catalog.ts";
import {
  ARMOR_CHIP_ENABLED,
  DAMAGE_ROLL_MAX_MULTIPLIER,
  DAMAGE_ROLL_MIN_MULTIPLIER,
  DEFENDER_AGILITY_EVASION_RATE,
  DEFENDER_SPEED_EVASION_RATE,
  LINEAR_HIT_BASE,
  LINEAR_HIT_STEP,
} from "../src/combat/engine.ts";
import { writeFile } from "../src/combat/export.ts";
import { aggregateScenarioRuns, buildSeedList } from "../src/combat/metrics.ts";
import { ALL_MODEL_CODES, buildCombatModel } from "../src/combat/models.ts";
import type { ModelCode, Race, ScenarioDefinition, StatLine, WarriorTemplate } from "../src/combat/types.ts";

const RACES: Race[] = ["Elf", "Dwarf", "Orc", "Human", "Goblin"];
const LORD_LEVELS = [1, 2, 4];
const TIER_INDEXES = [1, 2, 3, 4, 5, 6, 7, 8];
const PROGRESSION_LEVELS = Array.from({ length: 55 }, (_, index) => index + 1);
const LEVEL_GROUPS: Array<{ id: string; levels: Record<Race, number> }> = [
  { id: "1/1/1/1/1", levels: { Elf: 1, Dwarf: 1, Orc: 1, Human: 1, Goblin: 1 } },
  { id: "2/2/2/2/2", levels: { Elf: 2, Dwarf: 2, Orc: 2, Human: 2, Goblin: 2 } },
  { id: "4/4/4/4/4", levels: { Elf: 4, Dwarf: 4, Orc: 4, Human: 4, Goblin: 4 } },
  { id: "7/8/7/7/7", levels: { Elf: 7, Dwarf: 8, Orc: 7, Human: 7, Goblin: 7 } },
  { id: "12/14/12/12/12", levels: { Elf: 12, Dwarf: 14, Orc: 12, Human: 12, Goblin: 12 } },
  { id: "20/25/20/20/20", levels: { Elf: 20, Dwarf: 25, Orc: 20, Human: 20, Goblin: 20 } },
  { id: "30/35/30/30/30", levels: { Elf: 30, Dwarf: 35, Orc: 30, Human: 30, Goblin: 30 } },
  { id: "45/55/45/50/45", levels: { Elf: 45, Dwarf: 55, Orc: 45, Human: 50, Goblin: 45 } },
];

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

function average(values: number[]): number {
  return values.length === 0 ? 0 : values.reduce((sum, value) => sum + value, 0) / values.length;
}

type AnalysisMode = "level" | "tier" | "group" | "progression";
type StatName = keyof StatLine;

type StatScaleRule = {
  race: Race;
  minimumUnlockLevel: number;
  stat: StatName;
  scale: number;
};

function parseStatScaleRules(value: string | boolean | undefined): StatScaleRule[] {
  if (value === undefined) {
    return [];
  }
  if (typeof value !== "string") {
    throw new Error("--stat-scale requires rules such as Dwarf:7:hp=0.8.");
  }

  return value.split(",").map((entry) => {
    const match = /^(Elf|Dwarf|Orc|Human|Goblin):(\d+):(hp|damage|defense|accuracy|agility|speed)=([\d.]+)$/.exec(entry);
    if (!match) {
      throw new Error(`Invalid --stat-scale rule: ${entry}. Use Race:minimumUnlock:stat=scale.`);
    }

    const minimumUnlockLevel = Number(match[2]);
    const scale = Number(match[4]);
    if (!Number.isInteger(minimumUnlockLevel) || minimumUnlockLevel < 1 || !Number.isFinite(scale) || scale <= 0) {
      throw new Error(`Invalid --stat-scale rule: ${entry}.`);
    }

    return {
      race: match[1] as Race,
      minimumUnlockLevel,
      stat: match[3] as StatName,
      scale,
    };
  });
}

function applyStatScales(template: WarriorTemplate): WarriorTemplate {
  const applicableRules = statScaleRules.filter(
    (rule) => rule.race === template.race && template.unlockLordLevel >= rule.minimumUnlockLevel,
  );
  if (applicableRules.length === 0) {
    return template;
  }

  const stats = { ...template.stats };
  for (const rule of applicableRules) {
    stats[rule.stat] = Math.max(1, Math.round(stats[rule.stat] * rule.scale));
  }

  return { ...template, stats };
}

function getTemplateForBucket(race: Race, bucket: number | (typeof LEVEL_GROUPS)[number], mode: AnalysisMode): WarriorTemplate {
  let template: WarriorTemplate;

  if (mode === "tier") {
    template = getWarriorTemplateForRaceAtTierIndex(race, bucket as number);
  } else if (mode === "group") {
    const group = bucket as (typeof LEVEL_GROUPS)[number];
    template = getWarriorTemplateForRaceAtExactLordLevel(race, group.levels[race]);
  } else if (mode === "progression") {
    template = getStrongestUnlockedTemplateForRace(race, bucket as number);
  } else {
    template = getWarriorTemplateForRaceAtExactLordLevel(race, bucket as number);
  }

  if (args.original) {
    const original = ORIGINAL_WARRIOR_CATALOG.find((entry) => entry.id === template.id);
    if (!original) throw new Error(`Missing original template: ${template.id}`);
    return applyStatScales(original);
  }
  return applyStatScales(useV2 ? template : getV1Template(template));
}

function buildExactLevelDuelScenario(attackerRace: Race, defenderRace: Race, lordLevel: number): ScenarioDefinition {
  return buildDuelScenario(
    attackerRace,
    defenderRace,
    `l${lordLevel}`,
    getWarriorTemplateForRaceAtExactLordLevel(attackerRace, lordLevel),
    getWarriorTemplateForRaceAtExactLordLevel(defenderRace, lordLevel),
  );
}

function buildTierDuelScenario(attackerRace: Race, defenderRace: Race, tierIndex: number): ScenarioDefinition {
  return buildDuelScenario(
    attackerRace,
    defenderRace,
    `t${tierIndex}`,
    getWarriorTemplateForRaceAtTierIndex(attackerRace, tierIndex),
    getWarriorTemplateForRaceAtTierIndex(defenderRace, tierIndex),
  );
}

function buildGroupedDuelScenario(attackerRace: Race, defenderRace: Race, group: (typeof LEVEL_GROUPS)[number]): ScenarioDefinition {
  return buildDuelScenario(
    attackerRace,
    defenderRace,
    `g${group.id}`,
    getWarriorTemplateForRaceAtExactLordLevel(attackerRace, group.levels[attackerRace]),
    getWarriorTemplateForRaceAtExactLordLevel(defenderRace, group.levels[defenderRace]),
  );
}

function buildDuelScenario(
  attackerRace: Race,
  defenderRace: Race,
  bucketId: string,
  attackerTemplate: ReturnType<typeof getWarriorTemplateForRaceAtExactLordLevel>,
  defenderTemplate: ReturnType<typeof getWarriorTemplateForRaceAtExactLordLevel>,
  lordLevel = Math.max(attackerTemplate.unlockLordLevel, defenderTemplate.unlockLordLevel),
): ScenarioDefinition {
  return {
    id: `race-matchup-${bucketId}-${attackerRace.toLowerCase()}-vs-${defenderRace.toLowerCase()}`,
    description: `Race matchup ${bucketId}: ${attackerTemplate.className} versus ${defenderTemplate.className}.`,
    attacker: {
      lordId: `race-${attackerRace.toLowerCase()}-l${lordLevel}`,
      lordName: `Lord ${attackerRace}`,
      level: lordLevel,
      warriors: [createWarriorFromTemplate(attackerTemplate, "a1", attackerTemplate.className)],
    },
    defender: {
      lordId: `race-${defenderRace.toLowerCase()}-l${lordLevel}`,
      lordName: `Lord ${defenderRace}`,
      level: lordLevel,
      warriors: [createWarriorFromTemplate(defenderTemplate, "d1", defenderTemplate.className)],
    },
  };
}

const args = parseArgs(process.argv.slice(2));
const useV2 = !args.original && !args["balance-v1"];
const scaled = useV2 && !args["legacy-limit"];
if ([args["balance-v1"], args["balance-v2"], args.original].filter(Boolean).length > 1) throw new Error("Choose one catalog");
const catalog = args.original ? "original" : useV2 ? "balance-v2" : "balance-v1";
const seedCount = Number(args.seeds ?? 100);
const seedStart = Number(args.start ?? 1);
const modelFilter = typeof args.model === "string" ? args.model : useV2 ? hitModels.intermediate.code : undefined;
const mode: AnalysisMode =
  args.mode === "tier" ? "tier" : args.mode === "group" ? "group" : args.mode === "progression" ? "progression" : "level";
const summaryOnly = Boolean(args["summary-only"]);
const allMatchups = Boolean(args["all-matchups"]);
const cohortSummary = Boolean(args["cohort-summary"]);
const compact = Boolean(args.compact);
const costAdjusted = Boolean(args["cost-adjusted"]);
const write = Boolean(args.write);
const limit = Number(args.limit ?? (modelFilter ? 1 : 8));
const defenseScale = typeof args["defense-scale"] === "string" ? Number(args["defense-scale"]) : undefined;
const hitStep = typeof args["hit-step"] === "string" ? Number(args["hit-step"]) : undefined;
const agilityEvasionRate =
  typeof args["agility-evasion-rate"] === "string" ? Number(args["agility-evasion-rate"]) : useV2 ? hitModels.intermediate.agilityEvasionRate : undefined;
const speedEvasionRate =
  typeof args["speed-evasion-rate"] === "string" ? Number(args["speed-evasion-rate"]) : useV2 ? hitModels.intermediate.speedEvasionRate : undefined;
const damageMinMultiplier =
  typeof args["damage-min-multiplier"] === "string" ? Number(args["damage-min-multiplier"]) : undefined;
const damageMaxMultiplier =
  typeof args["damage-max-multiplier"] === "string" ? Number(args["damage-max-multiplier"]) : undefined;
const statScaleRules = parseStatScaleRules(args["stat-scale"]);
const seeds = buildSeedList(seedCount, seedStart);
const modelCodes = modelFilter ? [modelFilter as ModelCode] : ALL_MODEL_CODES;
const selectedModel = modelCodes.length === 1 ? buildCombatModel(modelCodes[0]!) : undefined;
const buckets = mode === "tier" ? TIER_INDEXES : mode === "group" ? LEVEL_GROUPS : mode === "progression" ? PROGRESSION_LEVELS : LORD_LEVELS;
const bucketLabel = mode === "tier" ? "tier" : mode === "group" ? "group" : mode === "progression" ? "lordLevel" : "level";
const effectiveDefenseScale =
  defenseScale ??
  (selectedModel?.defenseResolution === "P" ? 45 : null);
const effectiveHitStep =
  hitStep ??
  (selectedModel?.hitResolution === "D" ? LINEAR_HIT_STEP : null);
const effectiveAgilityEvasionRate = agilityEvasionRate ?? DEFENDER_AGILITY_EVASION_RATE;
const effectiveSpeedEvasionRate = speedEvasionRate ?? DEFENDER_SPEED_EVASION_RATE;
const effectiveDamageMinMultiplier =
  selectedModel?.damageRoll === "F" ? damageMinMultiplier ?? DAMAGE_ROLL_MIN_MULTIPLIER : null;
const effectiveDamageMaxMultiplier =
  selectedModel?.damageRoll === "F" ? damageMaxMultiplier ?? DAMAGE_ROLL_MAX_MULTIPLIER : null;

if (defenseScale !== undefined && (!Number.isFinite(defenseScale) || defenseScale <= 0)) {
  throw new Error("--defense-scale must be a positive number.");
}
if (hitStep !== undefined && (!Number.isFinite(hitStep) || hitStep <= 0)) {
  throw new Error("--hit-step must be a positive number.");
}
if (agilityEvasionRate !== undefined && (!Number.isFinite(agilityEvasionRate) || agilityEvasionRate < 0)) {
  throw new Error("--agility-evasion-rate must be zero or a positive number.");
}
if (speedEvasionRate !== undefined && (!Number.isFinite(speedEvasionRate) || speedEvasionRate < 0)) {
  throw new Error("--speed-evasion-rate must be zero or a positive number.");
}
if (damageMinMultiplier !== undefined && (!Number.isFinite(damageMinMultiplier) || damageMinMultiplier <= 0)) {
  throw new Error("--damage-min-multiplier must be a positive number.");
}
if (damageMaxMultiplier !== undefined && (!Number.isFinite(damageMaxMultiplier) || damageMaxMultiplier <= 0)) {
  throw new Error("--damage-max-multiplier must be a positive number.");
}
if (
  effectiveDamageMinMultiplier !== null &&
  effectiveDamageMaxMultiplier !== null &&
  effectiveDamageMinMultiplier > effectiveDamageMaxMultiplier
) {
  throw new Error("Damage minimum multiplier cannot exceed the maximum multiplier.");
}

const summaries = modelCodes.map((modelCode) => {
  const model = buildCombatModel(modelCode);
  const baseModel = scaled ? withV2Limit(model) : model;
  if (defenseScale !== undefined && baseModel.defenseResolution !== "P") {
    throw new Error("--defense-scale requires a model with proportional Defense (P).");
  }
  if (hitStep !== undefined && baseModel.hitResolution !== "D") {
    throw new Error("--hit-step requires a model with linear hit resolution (D).");
  }
  if ((damageMinMultiplier !== undefined || damageMaxMultiplier !== undefined) && baseModel.damageRoll !== "F") {
    throw new Error("Damage-roll multiplier overrides require the symmetric damage-band model (F).");
  }
  const modelOverride =
    !scaled && defenseScale === undefined && hitStep === undefined && agilityEvasionRate === undefined && speedEvasionRate === undefined && damageMinMultiplier === undefined && damageMaxMultiplier === undefined
      ? undefined
      : {
          ...baseModel,
          ...(defenseScale === undefined ? {} : { diminishingDefenseScale: defenseScale }),
          ...(hitStep === undefined ? {} : { linearHitStep: hitStep }),
          ...(agilityEvasionRate === undefined ? {} : { agilityEvasionRate }),
          ...(speedEvasionRate === undefined ? {} : { speedEvasionRate }),
          ...(damageMinMultiplier === undefined ? {} : { damageRollMinMultiplier: damageMinMultiplier }),
          ...(damageMaxMultiplier === undefined ? {} : { damageRollMaxMultiplier: damageMaxMultiplier }),
        };
  const racePointRates = new Map<Race, number[]>();
  const raceCostAdjustedPointRates = new Map<Race, number[]>();
  const raceValueIndexes = new Map<Race, number[]>();
  const matchupRows: Array<{
    bucket: string | number;
      race: Race;
      opponent: Race;
      className: string;
      stats: StatLine;
      cost: number;
    opponentCost: number;
    expectedPointRateByCost: number;
    pointRate: number;
    costAdjustedPointRate: number;
    valueIndex: number;
  }> = [];

  for (const race of RACES) {
    racePointRates.set(race, []);
    raceCostAdjustedPointRates.set(race, []);
    raceValueIndexes.set(race, []);
  }

  for (const bucket of buckets) {
    const bucketId = typeof bucket === "number" ? bucket : bucket.id;
    const scenarioLordLevel =
      mode === "progression"
        ? (bucket as number)
        : mode === "tier"
          ? Math.max(...RACES.map((race) => getWarriorTemplateForRaceAtTierIndex(race, bucket as number).unlockLordLevel))
          : mode === "group"
            ? Math.max(...Object.values((bucket as (typeof LEVEL_GROUPS)[number]).levels))
            : undefined;
    for (let leftIndex = 0; leftIndex < RACES.length; leftIndex += 1) {
      for (let rightIndex = leftIndex + 1; rightIndex < RACES.length; rightIndex += 1) {
        const leftRace = RACES[leftIndex]!;
        const rightRace = RACES[rightIndex]!;
        const leftTemplate = getTemplateForBucket(leftRace, bucket as never, mode);
        const rightTemplate = getTemplateForBucket(rightRace, bucket as never, mode);
        const leftForward = aggregateScenarioRuns(
          buildDuelScenario(leftRace, rightRace, String(bucketId), leftTemplate, rightTemplate, scenarioLordLevel),
          modelCode,
          seeds,
          modelOverride,
        );
        const rightForward = aggregateScenarioRuns(
          buildDuelScenario(rightRace, leftRace, String(bucketId), rightTemplate, leftTemplate, scenarioLordLevel),
          modelCode,
          seeds,
          modelOverride,
        );
        const leftPoints = leftForward.attackerWins + rightForward.defenderWins + 0.5 * (leftForward.draws + rightForward.draws);
        const leftPointRate = leftPoints / (leftForward.runs + rightForward.runs);
        const rightPointRate = 1 - leftPointRate;
        const leftExpectedPointRateByCost = leftTemplate.cost / (leftTemplate.cost + rightTemplate.cost);
        const rightExpectedPointRateByCost = 1 - leftExpectedPointRateByCost;
        const leftCostAdjustedPointRate = leftPointRate - leftExpectedPointRateByCost;
        const rightCostAdjustedPointRate = rightPointRate - rightExpectedPointRateByCost;
        const leftValueIndex = leftPointRate / leftExpectedPointRateByCost;
        const rightValueIndex = rightPointRate / rightExpectedPointRateByCost;

        racePointRates.get(leftRace)!.push(leftPointRate);
        racePointRates.get(rightRace)!.push(rightPointRate);
        raceCostAdjustedPointRates.get(leftRace)!.push(leftCostAdjustedPointRate);
        raceCostAdjustedPointRates.get(rightRace)!.push(rightCostAdjustedPointRate);
        raceValueIndexes.get(leftRace)!.push(leftValueIndex);
        raceValueIndexes.get(rightRace)!.push(rightValueIndex);
        matchupRows.push({
          bucket: bucketId,
          race: leftRace,
          opponent: rightRace,
          className: leftTemplate.className,
          stats: leftTemplate.stats,
          cost: leftTemplate.cost,
          opponentCost: rightTemplate.cost,
          expectedPointRateByCost: leftExpectedPointRateByCost,
          pointRate: leftPointRate,
          costAdjustedPointRate: leftCostAdjustedPointRate,
          valueIndex: leftValueIndex,
        });
        matchupRows.push({
          bucket: bucketId,
          race: rightRace,
          opponent: leftRace,
          className: rightTemplate.className,
          stats: rightTemplate.stats,
          cost: rightTemplate.cost,
          opponentCost: leftTemplate.cost,
          expectedPointRateByCost: rightExpectedPointRateByCost,
          pointRate: rightPointRate,
          costAdjustedPointRate: rightCostAdjustedPointRate,
          valueIndex: rightValueIndex,
        });
      }
    }
  }

  const raceSummaries = RACES.map((race) => {
    const rates = racePointRates.get(race)!;
    return {
      race,
      averagePointRate: average(rates),
      averageCostAdjustedPointRate: average(raceCostAdjustedPointRates.get(race)!),
      averageValueIndex: average(raceValueIndexes.get(race)!),
      minPointRate: Math.min(...rates),
      maxPointRate: Math.max(...rates),
    };
  }).sort((left, right) => right.averagePointRate - left.averagePointRate);

  const levelSummaries = buckets.map((bucket) => {
    const bucketId = typeof bucket === "number" ? bucket : bucket.id;

    return {
      bucket: bucketId,
      races: RACES.map((race) => {
        const templateEntry = getTemplateForBucket(race, bucket as never, mode);
        const rows = matchupRows.filter((entry) => entry.bucket === bucketId && entry.race === race);

        return {
          race,
          className: templateEntry.className,
          cost: templateEntry.cost,
          stats: templateEntry.stats,
          averagePointRate: average(rows.map((entry) => entry.pointRate)),
          averageCostAdjustedPointRate: average(rows.map((entry) => entry.costAdjustedPointRate)),
          averageValueIndex: average(rows.map((entry) => entry.valueIndex)),
        };
      }),
    };
  });

  return {
    modelCode,
    raceSummaries,
    levelSummaries,
    matchupRows,
    dominanceSpread: raceSummaries[0]!.averagePointRate - raceSummaries[raceSummaries.length - 1]!.averagePointRate,
    costAdjustedSpread:
      Math.max(...raceSummaries.map((entry) => entry.averageCostAdjustedPointRate)) -
      Math.min(...raceSummaries.map((entry) => entry.averageCostAdjustedPointRate)),
    valueSpread:
      Math.max(...raceSummaries.map((entry) => entry.averageValueIndex)) -
      Math.min(...raceSummaries.map((entry) => entry.averageValueIndex)),
  };
}).sort((left, right) => {
  if (costAdjusted) {
    return left.costAdjustedSpread - right.costAdjustedSpread;
  }

  return left.dominanceSpread - right.dominanceSpread;
});

console.log(`Race all-vs-all analysis (catalog=${catalog}, limit=${scaled ? "scaled300" : "legacy"})`);
console.log(`${bucketLabel}s=${buckets.map((bucket) => (typeof bucket === "number" ? bucket : bucket.id)).join(", ")} seeds=${seedCount} start=${seedStart}`);
if (defenseScale !== undefined) {
  console.log(`diminishingDefenseScale=${defenseScale}`);
}
if (statScaleRules.length > 0) {
  console.log(`statScale=${statScaleRules.map((rule) => `${rule.race}:${rule.minimumUnlockLevel}:${rule.stat}=${rule.scale}`).join(",")}`);
}
if (costAdjusted) {
  console.log("costAdjusted=true: expectedPointRateByCost = ownCost / (ownCost + opponentCost); valueIndex = pointRate / expectedPointRateByCost");
}
if (write) {
  const speedEvasionLabel = String(effectiveSpeedEvasionRate).replace(".", "_");
  const agilityEvasionLabel = String(effectiveAgilityEvasionRate).replace(".", "_");
  const damageRollLabel =
    effectiveDamageMinMultiplier === null || effectiveDamageMaxMultiplier === null
      ? selectedModel?.damageRoll ?? "mixed"
      : `${effectiveDamageMinMultiplier}-${effectiveDamageMaxMultiplier}`.replaceAll(".", "_");
  const statScaleLabel =
    statScaleRules.length === 0
      ? ""
      : `-stat-scale-${statScaleRules.map((rule) => `${rule.race}-l${rule.minimumUnlockLevel}-${rule.stat}-${rule.scale}`.replaceAll(".", "_")).join("-")}`;
  const baseName = `race-matchups-${mode}${args.original ? "" : "-" + catalog}${scaled ? "-scaled300" : ""}-${modelFilter ?? "all-models"}-${defenseScale === undefined ? "default-scale" : `K${defenseScale}`}${statScaleLabel}-hit-base-${LINEAR_HIT_BASE}-hit-step-${effectiveHitStep ?? "mixed"}-damage-roll-${damageRollLabel}-agility-evasion-${agilityEvasionLabel}-speed-evasion-${speedEvasionLabel}-${seedCount}seeds`;
  await writeFile(
    `simulation-results/${baseName}.json`,
    JSON.stringify(
      {
        mode,
        buckets,
        seedCount,
        seedStart,
        catalog,
        actionLimitPolicy: scaled ? "scaled300" : "legacy",
        defenseScale: effectiveDefenseScale,
        linearHitBase: LINEAR_HIT_BASE,
        linearHitStep: effectiveHitStep,
        damageRoll: selectedModel?.damageRoll ?? null,
        armorChipEnabled: ARMOR_CHIP_ENABLED,
        defenderAgilityEvasionRate: effectiveAgilityEvasionRate,
        defenderSpeedEvasionRate: effectiveSpeedEvasionRate,
        damageRollMinMultiplier: effectiveDamageMinMultiplier,
        damageRollMaxMultiplier: effectiveDamageMaxMultiplier,
        statScaleRules,
        summaries,
      },
      null,
      2,
    ),
  );
  console.log(`Saved full results to simulation-results/${baseName}.json`);
}

if (compact) {
  console.table(
    summaries.slice(0, limit).map((summary) => {
      const raceRates = Object.fromEntries(
        summary.raceSummaries.map((entry) => [entry.race, Number(entry.averagePointRate.toFixed(3))]),
      );

      return {
        model: summary.modelCode,
        spread: Number(summary.dominanceSpread.toFixed(3)),
        ...(costAdjusted
          ? {
              costSpread: Number(summary.costAdjustedSpread.toFixed(3)),
              valueSpread: Number(summary.valueSpread.toFixed(3)),
              Elf: raceRates.Elf,
              Dwarf: raceRates.Dwarf,
              Orc: raceRates.Orc,
              Human: raceRates.Human,
              Goblin: raceRates.Goblin,
              elfValue: Number(summary.raceSummaries.find((entry) => entry.race === "Elf")!.averageValueIndex.toFixed(3)),
              dwarfValue: Number(summary.raceSummaries.find((entry) => entry.race === "Dwarf")!.averageValueIndex.toFixed(3)),
              orcValue: Number(summary.raceSummaries.find((entry) => entry.race === "Orc")!.averageValueIndex.toFixed(3)),
              humanValue: Number(summary.raceSummaries.find((entry) => entry.race === "Human")!.averageValueIndex.toFixed(3)),
              goblinValue: Number(summary.raceSummaries.find((entry) => entry.race === "Goblin")!.averageValueIndex.toFixed(3)),
            }
          : {
              Elf: raceRates.Elf,
              Dwarf: raceRates.Dwarf,
              Orc: raceRates.Orc,
              Human: raceRates.Human,
              Goblin: raceRates.Goblin,
            }),
      };
    }),
  );
} else {
  for (const summary of summaries.slice(0, limit)) {
    console.log(`\nModel: ${summary.modelCode} dominanceSpread=${summary.dominanceSpread.toFixed(3)}`);
    console.table(
      summary.raceSummaries.map((entry) => ({
        race: entry.race,
        avgPointRate: Number(entry.averagePointRate.toFixed(3)),
        avgCostAdjustedPointRate: Number(entry.averageCostAdjustedPointRate.toFixed(3)),
        avgValueIndex: Number(entry.averageValueIndex.toFixed(3)),
        minPointRate: Number(entry.minPointRate.toFixed(3)),
        maxPointRate: Number(entry.maxPointRate.toFixed(3)),
      })),
    );
    if (cohortSummary) {
      console.table(
        summary.levelSummaries.map((entry) => {
          const rates = Object.fromEntries(
            entry.races.map((race) => [race.race, Number(race.averagePointRate.toFixed(3))]),
          );
          const values = entry.races.map((race) => race.averagePointRate);

          return {
            [bucketLabel]: entry.bucket,
            spread: Number((Math.max(...values) - Math.min(...values)).toFixed(3)),
            Elf: rates.Elf,
            Dwarf: rates.Dwarf,
            Orc: rates.Orc,
            Human: rates.Human,
            Goblin: rates.Goblin,
          };
        }),
      );
    }
    if (!summaryOnly) {
      console.table(
        summary.matchupRows
          .filter((entry) => allMatchups || entry.pointRate < 0.25 || entry.pointRate > 0.75)
          .sort((left, right) => String(left.bucket).localeCompare(String(right.bucket)) || left.race.localeCompare(right.race))
          .map((entry) => ({
            [bucketLabel]: entry.bucket,
            matchup: `${entry.race} vs ${entry.opponent}`,
            class: entry.className,
            cost: entry.cost,
            opponentCost: entry.opponentCost,
            pointRate: Number(entry.pointRate.toFixed(3)),
            expectedByCost: Number(entry.expectedPointRateByCost.toFixed(3)),
            costAdjusted: Number(entry.costAdjustedPointRate.toFixed(3)),
            valueIndex: Number(entry.valueIndex.toFixed(3)),
          })),
      );
    }
  }
}
