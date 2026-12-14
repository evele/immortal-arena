import { getV1Template } from "../src/combat/catalog.ts";
import { createWarriorFromTemplate, getStrongestUnlockedTemplateForRace, WARRIOR_CATALOG } from "../src/combat/catalog.ts";
import { scaledActionLimit, simulateBattle } from "../src/combat/engine.ts";
import { hitModels, withV2Limit } from "./hit-models.ts";
import type { CombatModel, Race, WarriorTemplate } from "../src/combat/types.ts";

const useV2 = !process.argv.includes("--balance-v1");
const scaled = useV2 && !process.argv.includes("--legacy-limit") && !process.argv.includes("--cap-300");
const compareHits = process.argv.includes("--compare-hits");
const races: Race[] = ["Elf", "Dwarf", "Orc", "Human", "Goblin"];
const levels = [...new Set(WARRIOR_CATALOG.map((w) => w.unlockLordLevel))].sort((a, b) => a - b);
const large = process.argv.includes("--seven");
const medium = process.argv.includes("--five");
if (medium && large) throw new Error("Select one team size");
const teamSize = large ? 7 : medium ? 5 : 3;
const cap = process.argv.includes("--cap-300") ? 300 : Infinity;
const showHitStats = compareHits || (useV2 && !Number.isFinite(cap));
const seeds = teamSize === 3 ? 200 : 50;

function side(team: WarriorTemplate[], level: number, id: string) {
  return {
    lordId: id,
    lordName: id,
    level,
    warriors: team.map((w, i) => createWarriorFromTemplate(w, id + i, w.className)),
  };
}

function analyze(level: number, model: CombatModel) {
  const units = races.map((race) => {
    const template = getStrongestUnlockedTemplateForRace(race, level);
    return useV2 ? template : getV1Template(template);
  });
  const scores = new Map(races.map((race) => [race, { points: 0, games: 0 }]));
  let pairs = 0;
  let draws = 0;
  let previousDraws = 0;
  let totalActions = 0;
  let atCap = 0;
  let hits = 0;
  let actions = 0;
  let draws300 = 0;
  const previousLimit = 100 + (level - 1) * 4;
  // Keep the shared teammates in the same positions. In 7v7 add one of each race and a duplicate.
  for (const [i, left] of units.entries()) {
    for (const right of units.slice(i + 1)) {
      const others = units.filter((w) => w !== left && w !== right);
      for (const omitted of others) {
        const core = large ? [...units, omitted]
          : medium ? [...others, omitted]
          : others.filter((w) => w !== omitted);
        const cost = core.reduce((sum, w) => sum + w.cost, 0);
        if (Math.abs(left.cost - right.cost) > 0.05 * (cost + Math.min(left.cost, right.cost))) continue;
        pairs++;
        const a = side([...core, left], level, "a");
        const b = side([...core, right], level, "b");
        for (const [attacker, defender] of [[a, b], [b, a]] as const) {
          const attacking = scores.get(attacker === a ? left.race : right.race)!;
          const defending = scores.get(attacker === a ? right.race : left.race)!;
          for (let seed = 4001; seed < 4001 + seeds; seed++) {
            const { outcome: fullOutcome, actionCount, metrics } = simulateBattle({ attacker, defender, modelCode: model.code, seed }, model);
            // K checks elimination first. Only battles needing another action become draws.
            const outcome = actionCount > cap ? "draw" : fullOutcome;
            hits += metrics.landedHits;
            actions += actionCount;
            if (actionCount > 300 || fullOutcome === "draw") draws300++;
            totalActions += Math.min(actionCount, cap);
            if (actionCount >= cap) atCap++;
            // Model K stops immediately. A kill on the old limit still counted as a win.
            if (actionCount > previousLimit || fullOutcome === "draw") previousDraws++;
            const points = outcome === "draw" ? 0.5 : Number(outcome === "attacker_win");
            if (outcome === "draw") draws++;
            attacking.points += points;
            defending.points += 1 - points;
            attacking.games++;
            defending.games++;
          }
        }
      }
    }
  }
  const rates = Object.fromEntries([...scores].map(([race, s]) => [
    race, s.games ? (100 * s.points / s.games).toFixed(1) : "—",
  ]));
  const games = pairs * seeds * 2;
  const meanActions = Math.round(totalActions / games);
  if (scaled) {
    return { level, games, limit: scaledActionLimit(level, level, teamSize * 2),
      draws, drawPct: (100 * draws / games).toFixed(2), meanActions, ...rates };
  }
  if (showHitStats) {
    return { level, games, hitPct: (100 * hits / actions).toFixed(1), meanActions: Math.round(actions / games),
      draws300, drawPct300: (100 * draws300 / games).toFixed(2) };
  }
  if (Number.isFinite(cap)) {
    return { level, games, atCap, draws, drawPct: (100 * draws / games).toFixed(2), meanActions };
  }
  return { level, pairs, games, previousDraws, draws, meanActions, ...rates };
}

const defaultModel = useV2 ? hitModels.intermediate : hitModels.linear;
if (useV2) console.log("Catalog V2");
if (scaled || showHitStats) {
  const models = compareHits ? hitModels : { intermediate: defaultModel };
  for (const [name, model] of Object.entries(models)) {
    console.log(name, scaled ? "scaled300" : "legacy");
    const selected = scaled ? withV2Limit(model) : model;
    console.table((scaled ? levels : [45, 50, 55]).map((level) => analyze(level, selected)));
  }
} else {
  console.table((large && !Number.isFinite(cap) ? [45, 50, 55] : levels).map((level) => analyze(level, defaultModel)));
}
