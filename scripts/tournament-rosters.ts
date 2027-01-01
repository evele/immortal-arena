import { assignCare, carePolicies } from "./care-assignment.ts";
import { readMarket } from "./equipment.ts";
import { healingRotation } from "./report-healing.ts";
import { profiles, targeting } from "./rival-choice.ts";
import { dailyTraining, expandedPlans, season, type TournamentEntry } from "./simulate-season.ts";
import { STARTING_GOLD } from "../src/economy.ts";
import { DEFAULT_PERSONAL_CURVE, trainingStyles, type Warrior } from "./warrior-progression.ts";
import { SeededRng } from "../src/combat/random.ts";

// Match one 400-lord competing-care season with mixed rival preferences.
const seed = Number(process.argv.find(a => a.startsWith("--seed="))?.slice(7) ?? 1001);
if (!Number.isSafeInteger(seed) || seed < 1001) throw new Error("Expected a season seed >= 1001");
const requestedFatigue = process.argv.find(a => a.startsWith("--fatigue="))?.slice(10);
const rotation = Number(process.argv.find(a => a.startsWith("--styles="))?.slice(9) ?? 0);
if (![0, 1, 2].includes(rotation)) throw new Error("Expected --styles=0, 1 or 2");
// Shuffle independently from the season RNG; rotating by one crosses each lord with every style.
const shuffle = new SeededRng(seed + 700000);
const assignments = Array.from({ length: 400 }, (_, id) => trainingStyles[(id + rotation) % 3]!);
for (let i = assignments.length - 1; i > 0; i--) {
  const j = shuffle.nextInt(0, i);
  [assignments[i], assignments[j]] = [assignments[j]!, assignments[i]!];
}
const market = readMarket(await Bun.file("docs/items-and-equipment.md").text());
const byLord = assignCare(seed, 0, 0, 400);
const choices = byLord.map((care, id) =>
  targeting(profiles[(carePolicies.indexOf(care) + Math.floor(id / 100)) % 5]!));
const snapshots: Record<number, TournamentEntry[]> = {};
const audit = process.argv.includes("--audit");
const requested = process.argv.find(a => a.startsWith("--personal="))?.slice(11) ?? DEFAULT_PERSONAL_CURVE;
const coefficients = typeof requested === "string" && /^(\d+),(\d+)$/.exec(requested);
const personalCurve = coefficients ? { slope: Number(coefficients[1]), quadratic: Number(coefficients[2]) } : requested;
const limit = process.argv.find(a => a.startsWith("--daily-limit="))?.slice(14);
const dailyTrainingLimit = limit === undefined ? undefined : Number(limit);
// Calibrated seasons use the zero-floor mixed population. Named historical
// curves and hard-limit studies retain their original no-fatigue control.
const fatigue = requestedFatigue === "none" ? undefined : requestedFatigue ??
  (typeof personalCurve === "object" && dailyTrainingLimit === undefined ? "gradual" : undefined);
if (fatigue !== undefined && fatigue !== "rewards" && fatigue !== "steps" && fatigue !== "gradual20" && fatigue !== "gradual")
  throw new Error("Expected --fatigue=none, rewards, steps, gradual20 or gradual");
if (typeof personalCurve === "string" && personalCurve !== "linear" && personalCurve !== "quadratic" && personalCurve !== "late")
  throw new Error("Expected --personal=linear, quadratic, late or slope,quadratic");
if (typeof personalCurve === "object" && ![personalCurve.slope, personalCurve.quadratic].every(x => Number.isSafeInteger(x) && x <= 1000))
  throw new Error("Expected integer coefficients between 0 and 1000");
const mode = process.argv.find(a => a.startsWith("--focus="))?.slice(8);
if (mode && mode !== "elf" && mode !== "switch") throw new Error("Expected --focus=elf or --focus=switch");
const trainingPreference = mode ? { lordId: 117, template: "elf-lord", untilBerserker: mode === "switch" } : undefined;
const hires = new Map<Warrior, { day: number; lordLevel: number; owner: number }>();
const milestones: Record<number, number> = {};
const investments: Record<string, number | string>[] = [];
const resets: Record<string, number>[] = [];
let allowance = 5, issued = 0, recruits = 0;
const history: { day: number; lordLevel: number; allowance: number; elf: number; berserker: number }[] = [];
const rows = season(0, seed, undefined, false, false,
  { focus: true, stat: "balanced", adaptiveTrainer: true, trainingGoldPercent: 20, personalCurve,
    ...(fatigue ? { trainingFatigue: fatigue } : {}),
    ...(fatigue === "gradual" ? { trainingStyles: assignments } : {}),
    ...(dailyTrainingLimit !== undefined ? { dailyTrainingLimit } : {}),
    ...(trainingPreference ? { trainingPreference } : {}) }, 50,
  { market, armed: false, expanded: true, randomShopping: true, rotation: healingRotation(seed, 0), fillFirst: true, revised: true },
  { resetHours: 12, fixedSchedule: true, activity: { peakHour: 12, sigmaHours: 4, visits: 3 },
    interval: 15, policy: "full", hpPerGold: 2, byLord }, 400, choices,
  { days: [7, 14, 30, 60, 90], barehand: process.argv.includes("--barehand"),
    ...(audit ? { trace: {
      lordId: 117,
      investment(day, from, lord) {
        const plan = expandedPlans[lord.plan]!;
        const choice = plan[(lord.level - 2) % plan.length]!;
        const increase = choice === "T" ? lord.units.length : 0;
        allowance += increase;
        if (allowance !== dailyTraining(lord)) throw new Error("Training upgrade mismatch");
        investments.push({ day, from, level: lord.level, choice, owned: lord.units.length,
          slots: lord.slots, increase, allowance, gold: lord.gold });
      },
      reset(day, from, lord, totals) {
        const grant = totals.issued - issued;
        if (grant !== (resets.at(-1)?.allowance ?? 5)) throw new Error("Unexpected grant");
        issued = totals.issued;
        const balance = STARTING_GOLD + totals.salary + totals.pvp + totals.training + totals.resale
          - recruits - totals.equipment - totals.healing;
        if (balance !== lord.gold) throw new Error(`Gold mismatch on day ${day}: ${balance} vs ${lord.gold}`);
        resets.push({ day, from, level: lord.level, owned: lord.units.length, slots: lord.slots,
          allowance, grant, gold: lord.gold, recruits, ...totals,
          berserker: lord.units.find(w => w.template.id === "dwarf-berserker")?.level ?? 0 });
      },
    } } : {}),
    observeShop(day, lord) {
      if (!audit) return;
      if (lord.id === 117) {
        for (const w of lord.units) if (!hires.has(w)) recruits += w.template.cost;
        milestones[lord.level] ??= day;
        const elf = lord.units.find(w => w.template.id === "elf-lord");
        const berserker = lord.units.find(w => w.template.id === "dwarf-berserker");
        if (elf && (!hires.has(elf) || (berserker && !hires.has(berserker)) || history.at(-1)?.day !== day)) {
          history.push({ day, lordLevel: lord.level, allowance: dailyTraining(lord),
            elf: elf.level, berserker: berserker?.level ?? 0 });
        }
      }
      for (const w of lord.units) if (!hires.has(w)) hires.set(w, { day, lordLevel: lord.level, owner: lord.id });
    },
    capture(day, entries) { snapshots[day] = entries; } });
if (audit) {
  const warriors = Array.from(hires, ([w, hire]) => ({ ...hire, id: w.template.id, level: w.level,
    sessions: w.sessions, trainingXP: w.trainingXP, pvpXP: w.pvpXP }));
  // Verify personal thresholds independently of grant(), including replaced units.
  const costs = [0];
  for (let level = 1; level <= Math.max(...warriors.map(w => w.level)); level++) {
    const extra = personalCurve === "late" ? 12 * Math.max(0, level - 50) ** 2 :
      personalCurve === "quadratic" ? 6 * (level - 1) ** 2 : 0;
    const step = typeof personalCurve === "object"
      ? 300 + personalCurve.slope * (level - 1) + personalCurve.quadratic * (level - 1) ** 2
      : 300 * level + extra;
    costs.push(costs[level - 1]! + step);
  }
  for (const w of hires.keys()) {
    if (w.xp !== w.trainingXP + w.pvpXP || w.xp < costs[w.level - 1]! ||
        w.xp >= costs[w.level]!) throw new Error("Invalid warrior progression");
  }
  for (const lord of rows) {
    const owned = warriors.filter(w => w.owner === lord.id);
    for (const key of ["sessions", "trainingXP", "pvpXP"] as const) {
      if (owned.reduce((n, w) => n + w[key], 0) !== lord.progression![key])
        throw new Error(`Unaccounted ${key} for lord ${lord.id}`);
    }
    if (lord.xp !== lord.progression!.pvpXP) throw new Error("PvP pool mismatch");
  }
  const styles = fatigue === "gradual" ? { rotation, assignments } : undefined;
  console.log(JSON.stringify({ seed, fatigue, styles, personalCurve, dailyTrainingLimit, milestones, history, investments, resets, warriors, rows }));
} else console.log(JSON.stringify(snapshots));
