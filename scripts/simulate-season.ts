import { pvpRecord, type BattleRecord } from "../src/standings.ts";
import { cost, observe, type targeting } from "./rival-choice.ts";
import { STARTING_GOLD, SEASON_DAYS, RESET_HOURS, replenish } from "../src/economy.ts";
import { inventory, outfit, policies, veteran, type Market } from "./equipment.ts";
import { chooseTrainee, recruit, sharePvpXP, train, trainedStats, trainingPayout, type Trial } from "./warrior-progression.ts";
import { createWarriorFromTemplate, getWarriorTemplatesForRace, getStrongestUnlockedTemplateForRace, getWarriorTemplateById } from "../src/combat/catalog.ts";
import { simulateV2Outcome } from "../src/combat/engine.ts";
import { SeededRng } from "../src/combat/random.ts";
import type { BattleSide, Race, StatLine, WarriorTemplate } from "../src/combat/types.ts";
import { arrivals, threshold, curveThreshold, DEFAULT_LORD_CURVE, type WinCurve, type Population } from "./simulate-population.ts";
import { Infirmary, ledger, loginTimes, resetVisits, sessionStart, type Recovery } from "./season-recovery.ts";

// Repeating investment priorities: attack, salary, warrior slot, training.
export const plans = {
  attacks: "AAASAAWT",
  salary: "SSSASSWT",
  army: "WWWAWWST",
  training: "TTTATTWS",
  balanced: "ASWTASWT",
};
const names = Object.keys(plans) as (keyof typeof plans)[];
const priority = { attacks: "A", salary: "S", army: "W", training: "T" };
export const expandedPlans: Record<string,string> = { ...plans };
for (const [main, cycle] of Object.entries(plans)) {
  if (main === "balanced") continue;
  for (const [secondary, code] of Object.entries(priority)) {
    // Move the second point of the existing specialist cycle to its secondary priority.
    if (secondary !== main) expandedPlans[main + "-" + secondary] = cycle[0] + code + cycle.slice(2);
  }
}
export const races: Race[] = ["Human", "Orc", "Elf", "Dwarf", "Goblin"];
const berserker = getWarriorTemplateById("dwarf-berserker");

export function assignment(id: number, seed: number, expanded = false) {
  const plan = names[(id + seed) % 5]!;
  const race = ((id % 5) * 2 + Math.floor(id / 5) + seed) % 5;
  if (!expanded || plan === "balanced") return { plan, race };
  // Stepping four groups of five cycles through every race before repeating.
  const variants = [plan, ...Object.keys(priority).filter(k => k !== plan).map(k => plan + "-" + k)];
  const index = (Math.floor(id / 5) + seed + names.indexOf(plan)) % 4;
  return { plan: variants[index]!, race };
}

function permutations(chars: string): string[] {
  if (!chars) return [""];
  return [...chars].flatMap(c => permutations(chars.replace(c, "")).map(tail => c + tail));
}
export const balancedOrders = permutations("ASTW");

// One balanced lord per five IDs. Across six seeds each order sees every race
// once per arrival schedule. Swap the two staggered schedules' early/late halves.
export function balancedOrder(id: number, seed: number, batch: number, race: number) {
  const group = (seed - 1001 + race) % 6;
  const slot = (Math.floor(id / 25) + race + (batch === 5 ? 2 : 0)) % 4;
  return balancedOrders[4 * group + slot]!;
}

function createLord(id: number, start: number, seed: number, expanded: boolean, orderBatch?: number, offset = 0) {
  const { plan, race } = assignment(id + offset, seed, expanded);
  const starter = getStrongestUnlockedTemplateForRace(races[race]!, 1);
  const order = plan === "balanced" && orderBatch !== undefined ? balancedOrder(id, seed, orderBatch, race) : undefined;
  return { id, start, plan, race, order, units: [recruit(starter)],
    level: 1, xp: 0, gold: STARTING_GOLD - starter.cost, salary: 0, attacks: 5, training: 0, slots: 1,
    bank: 0, points: 0, choices: 0, spent: 0, lost: 0, wins: 0, draws: 0,
    unlock: 0, bought: 0, level30: 0, level7: 0, uphill: 0 };
}
type Lord = ReturnType<typeof createLord>;

export function multiplier(gap: number) {
  return Math.max(0.5, 1 + gap * 0.1);
}

export function invest(l: Pick<Lord, "plan" | "points" | "choices" | "attacks" | "salary" | "training" | "slots"> & { order?: string | undefined; units: readonly unknown[] }, trial?: Trial) {
  const plan = trial?.skipBalancedTraining && l.plan === "balanced"
    ? plans.balanced.replaceAll("T", "S") : l.order ?? expandedPlans[l.plan]!;
  while (l.points > 0) {
    const choice = plan[l.choices % plan.length];
    l.choices++;
    l.points--;
    if (choice === "A") l.attacks++;
    if (choice === "S") l.salary++;
    if (choice === "W") l.slots++;
    // Store extra sessions per reset, not points. Only warriors already owned count.
    if (choice === "T") l.training += l.units.length;
  }
}

export function dailyTraining(l: Pick<Lord, "training">) {
  return 5 + l.training;
}

// Compare class positions within each race because unlock levels differ.
const tiers = new Map(races.flatMap(race =>
  getWarriorTemplatesForRace(race).map((t, i) => [t.id, i] as const)));
const offers = new Map<number, WarriorTemplate[]>();

export function randomRecruit(rng: SeededRng, level: number, gold: number, previousId?: string) {
  if (!offers.has(level)) offers.set(level, races.map(r => getStrongestUnlockedTemplateForRace(r, level)));
  const previous = previousId === undefined ? -1 : tiers.get(previousId)!;
  const choices = offers.get(level)!.filter(t => t.cost <= gold && tiers.get(t.id)! > previous);
  return choices.length ? choices[rng.nextInt(0, choices.length - 1)] : undefined;
}

function buy(l: Lord, day: number, slotsFirst: boolean, keep?: ReturnType<typeof recruit>, shopping?: SeededRng) {
  if (l.unlock && !l.bought) {
    if (l.gold < berserker.cost) return;
    l.gold -= berserker.cost;
    l.bought = day;
    if (l.units.length >= l.slots) {
      l.units.sort((a,b) => b.template.cost - a.template.cost);
      l.units.splice(l.units.at(-1) === keep ? -2 : -1, 1);
    }
    l.units.push(recruit(berserker));
  }
  const initialCount = l.units.length;
  const order = Array.from({ length: l.slots }, (_, i) => slotsFirst ? (initialCount + i) % l.slots : i);
  if (shopping) {
    // Leave vacant slots in insertion order, including when they come first.
    const start = slotsFirst ? l.slots - initialCount : 0;
    for (let i = start + initialCount - 1; i > start; i--) {
      const j = shopping.nextInt(start, i);
      [order[i], order[j]] = [order[j]!, order[i]!];
    }
  }
  for (const i of order) {
    const old = l.units[i];
    if ((keep && old === keep) || old?.template.id === berserker.id) continue;
    const next = shopping ? randomRecruit(shopping, l.level, l.gold, old?.template.id)
      : getStrongestUnlockedTemplateForRace(old?.template.race ?? races[(l.race + i) % 5]!, l.level);
    if (!next) continue;
    if (!old && i > l.units.length) continue;
    if (next.cost > l.gold || old?.template.id === next.id) continue;
    l.gold -= next.cost;
    l.units[i] = recruit(next);
  }
}

function army(l: Lord, trial?: Trial, weaknesses = false, barehand = false) {
  const id = String(l.id);
  const warriors = l.units.map((unit, i) => {
    const {template, sessions} = unit;
    const w = createWarriorFromTemplate(template, id + "-" + i, template.className);
    if (trial) return {
      ...w, ...(weaknesses && !barehand ? { matchup: unit.matchup } : {}),
      stats: trainedStats(unit, trial.stat, barehand ? undefined : unit.equipment, trial.special),
    };
    const bonus = Math.min(25, Math.floor(sessions / 10));
    for (const key of Object.keys(w.stats) as (keyof StatLine)[]) {
      w.stats[key] = Math.round(w.stats[key] * (1 + bonus / 100));
    }
    return w;
  });
  return { lordId: id, lordName: id, level: l.level, warriors };
}

export function battleGold(xp: number, percent = 50) {
  return Math.floor(xp * percent / 100);
}

export type TournamentEntry = BattleSide & { plan: string; level: number };
type Snapshot = {
  days: number[]; barehand?: boolean;
  capture: (day: number, entries: TournamentEntry[]) => void;
  observeShop?: (day: number, lord: Readonly<Lord>) => void;
  trace?: {
    lordId: number;
    investment: (day: number, from: number, lord: Readonly<Lord>) => void;
    reset: (day: number, from: number, lord: Readonly<Lord>, totals: {
      issued: number; used: number; bank: number; expired: number; salary: number; pvp: number;
      training: number; healing: number; equipment: number; resale: number;
    }) => void;
  };
};

export function season(batch: 0 | 5 | 10, seed: number, winsRequired: number | WinCurve = DEFAULT_LORD_CURVE, slotsFirst = false, catchUp = false, trial?: Trial, goldPercent = 50, gear?: { market: Market; armed: boolean; rotation: number; fillFirst: boolean; revised: boolean; randomShopping?: boolean; expanded?: boolean; permute?: boolean; onMilestone?: (team: ReturnType<typeof army>, gold: number) => void }, recovery?: Recovery, population: Population = 100, choices?: ReturnType<typeof targeting>[], snapshot?: Snapshot) {
  if (recovery && !trial) throw new Error("Timed recovery requires warrior progression");
  if (trial?.revivalCapPercent !== undefined && !recovery) throw new Error("Revival cap requires a healing tariff");
  const rng = new SeededRng(seed);
  const levelCost = typeof winsRequired === "string" ? curveThreshold(winsRequired)
    : (level: number) => 300 + (threshold(level) - 300) * winsRequired / 10;
  // Rotate small samples through blocks of five to cover specialist variants.
  const block = ((seed - 1001 + batch / 5) % 20 + 20) % 20;
  const offset = population < 100 ? 5 * block : 0;
  const roster = arrivals(batch, population).map((day, i) => createLord(i, day, seed, gear?.expanded ?? false, gear?.permute ? batch : undefined, offset));
  const availability = roster.map(() => ({
    last: "other", maxOpponents: 0, visited: 0, blocked: 0, empty: 0, exhausted: 0, outside: 0, fallen: 0,
    expiredAfterBlock: 0, expiredAfterMiss: 0, expiredAfterOther: 0,
  }));
  const kept: Array<ReturnType<typeof recruit> | undefined> = [];
  const bags = gear && roster.map(l => inventory(policies[(l.id + gear.rotation) % policies.length]!));
  // Simulation only. Purchases never draw from combat or other lords' streams.
  // Preserve the original streams and keep the extra cohort clear of adjacent study seeds.
  const shopping = gear?.randomShopping ? roster.map(l =>
    new SeededRng(400000 + 100 * seed + l.id + Math.floor(l.id / 100) * 1000000)) : undefined;
  function shop(l: Lord, day: number) {
    purchase(l, day);
    snapshot?.observeShop?.(day, l);
  }
  function purchase(l: Lord, day: number) {
    const bag = bags?.[l.id];
    if (!gear || !bag) return buy(l, day, slotsFirst, kept[l.id]);
    const before = [...l.units];
    const draw = shopping?.[l.id];
    // In the matched comparison fund vacant slots before allocating upgrade budgets.
    if (gear.fillFirst && !(l.unlock && !l.bought)) {
      while (l.units.length < l.slots) {
        const next = draw ? randomRecruit(draw, l.level, l.gold)
          : getStrongestUnlockedTemplateForRace(races[(l.race + l.units.length) % races.length]!, l.level);
        if (!next || l.gold < next.cost) {
          l.gold -= outfit(gear.market, bag, l.units, 0, gear.revised);
          return;
        }
        l.gold -= next.cost;
        l.units.push(recruit(next));
      }
    }
    const reserve = l.unlock && !l.bought ? 0 : Math.floor(l.gold *
      (bag.policy === "recruits" ? 0 : bag.policy === "mixed" ? 0.4 : 0.75));
    l.gold -= reserve;
    buy(l, day, slotsFirst, veteran(l.units, bag.policy), draw);
    l.gold += reserve;
    for (const unit of before) {
      if (!l.units.includes(unit)) {
        bag.replacements++;
        bag.lostXP += unit.xp;
      }
    }
    const budget = l.unlock && !l.bought ? 0 : l.gold;
    l.gold -= outfit(gear.market, bag, l.units, budget, gear.revised);
  }
  // Reporting only. Never consume randomness or change the order of the active roster.
  const categories = gear?.expanded ? Object.keys(expandedPlans) : names;
  const records = roster.map(() => ({
    defense: { wins: 0, draws: 0, losses: 0 },
    opponents: Object.fromEntries(categories.map(plan => [plan, { wins: 0, draws: 0, losses: 0 }])),
    battles30: undefined as BattleRecord | undefined, battles60: undefined as BattleRecord | undefined,
    xp30: null as number | null, xp60: null as number | null,
  }));
  const economy = roster.map(() => ({ salaryGold: 0, battleGold: 0, day4: 0, day30: 0 }));
  const teams = roster.map(l => army(l, trial, gear?.revised));
  const trainingRng = new SeededRng(seed + 100000);
  const totals = roster.map(() => ({ sessions: 0, trainingWins: 0, trainingDraws: 0, trainingXP: 0, pvpXP: 0, survivors: 0,
    trainingIncome: 0, coversRevival: 0, trainingFalls: 0, revivalQuotes: 0 }));
  const clock = new SeededRng(seed + 200000);
  const visits = recovery?.activity?.visits;
  const habits = visits ? roster.map(() => sessionStart(clock, recovery?.activity)) : [];
  const gaps = new SeededRng(seed + 300000);
  const clinic = recovery && new Infirmary(recovery);
  const logs = roster.map(ledger);
  const remaining = new Map<string, number>();
  const limit = trial?.dailyTrainingLimit;
  if (trial?.trainingFatigue === "gradual" && limit !== undefined)
    throw new Error("Test gradual exhaustion separately from a hard limit");
  if (limit !== undefined && (!Number.isSafeInteger(limit) || limit < 1 || !clinic))
    throw new Error("Daily training limit requires a positive integer and timed recovery");
  // Object identity survives slot reordering. Midnight, not the 12h reset, clears usage.
  const trainedToday = new Map<ReturnType<typeof recruit>, number>();
  function trainDaily(l: Lord, day: number, sessions = dailyTraining(l), last = true) {
    let missed = 0;
    const strongest = trial?.focus ? l.units.reduce((a,b) => a.template.cost >= b.template.cost ? a : b) : undefined;
    if (trial?.keepFrom && l.level >= trial.keepFrom) kept[l.id] ??= strongest;
    const protectedUnit = bags && veteran(l.units, bags[l.id]!.policy);
    const preference = trial?.trainingPreference;
    const preferred = preference?.lordId === l.id && !(preference.untilBerserker && l.bought)
      ? l.units.find(w => w.template.id === preference.template) : undefined;
    const target = preferred ?? protectedUnit ?? kept[l.id] ?? strongest;
    const style = trial?.trainingFatigue === "gradual" ? trial.trainingStyles?.[l.id] ?? "specialist" : undefined;
    const queue = limit === undefined && !style ? undefined : [...l.units].sort((a, b) =>
      Number(b === target) - Number(a === target) || b.template.cost - a.template.cost);
    let next = 0;
    const total = totals[l.id]!;
    for (let i = 0; i < sessions; i++) {
      if (queue && limit !== undefined) {
        while (next < queue.length && (trainedToday.get(queue[next]!) ?? 0) >= limit) next++;
        if (next === queue.length) { missed += sessions - i; break; }
      }
      const unit = queue ? (style ? chooseTrainee(queue, trainedToday, style) : queue[next])
        : target ?? l.units[(i + day) % l.units.length];
      if (!unit) { missed += sessions - i; break; }
      if (!trial) { unit.sessions++; continue; }
      const before = unit.xp;
      const equipment = gear?.armed ? unit.equipment : undefined;
      const battleSeed = trainingRng.nextInt(1, 0xffffffff);
      const max = clinic ? trainedStats(unit, trial.stat, equipment, trial.special).hp : 0;
      const hp = clinic?.prepare(unit, max, l, logs[l.id]!, "training", last);
      if (hp === 0) {
        if (queue) {
          if (style) queue.splice(queue.indexOf(unit), 1);
          else next++;
          i--;
          continue;
        }
        if (visits && target) { missed += sessions - i; break; }
        missed++;
        continue;
      }
      const attempt = (trainedToday.get(unit) ?? 0) + 1;
      const outcome = train(unit, l.level, trial.stat, battleSeed, trial.tiered, equipment,
        hp === undefined ? undefined : { currentHp: hp, remaining }, trial.adaptiveTrainer, trial.special,
        trial.personalCurve, trial.trainingFatigue, attempt);
      if (queue || trial.trainingFatigue) trainedToday.set(unit, attempt);
      if (hp !== undefined) clinic!.damage(unit, hp - (remaining.get("a") ?? 0), "training");
      const quote = clinic ? Math.ceil(max / clinic.rules.hpPerGold) : 0;
      const reference = trial.capReferenceHpPerGold ? Math.ceil(max / trial.capReferenceHpPerGold) : quote;
      const cap = trial.revivalCapPercent === undefined ? Infinity : reference * trial.revivalCapPercent / 100;
      const income = trainingPayout(unit.xp - before, outcome, trial.trainingGoldPercent ?? 0, cap);
      l.gold += income;
      total.trainingIncome += income;
      if (clinic) {
        if (income >= quote) total.coversRevival++;
        if (!remaining.has("a")) {
          total.trainingFalls++;
          total.revivalQuotes += quote;
        }
      }
      total.sessions++;
      total.trainingWins += Number(outcome === "attacker_win");
      total.trainingDraws += Number(outcome === "draw");
      total.trainingXP += unit.xp - before;
    }
    teams[l.id] = army(l, trial, gear?.revised);
    return missed;
  }
  function living(l: Lord) {
    return !clinic || teams[l.id]!.warriors.some((w,i) => clinic.hp(l.units[i]!, w.stats.hp) > 0);
  }
  function fight(l: Lord, rival: Lord, survivorIds?: string[]) {
    const sides = [l, rival];
    if (clinic) for (const side of sides) {
      teams[side.id]!.warriors.forEach((w,i) => w.currentHp = clinic.hp(side.units[i]!, w.stats.hp));
    }
    const battleSeed = rng.nextInt(1, 0xffffffff);
    recovery?.replay?.(teams[l.id]!, teams[rival.id]!, battleSeed);
    const result = simulateV2Outcome(teams[l.id]!, teams[rival.id]!, battleSeed, survivorIds, clinic ? remaining : undefined);
    if (clinic && teams[rival.id]!.warriors.some(w => w.currentHp! < w.stats.hp)) {
      logs[l.id]!.vsWounded++;
      if (result === "attacker_win") logs[l.id]!.wonVsWounded++;
    }
    if (clinic) for (const side of sides) {
      teams[side.id]!.warriors.forEach((w,i) =>
        clinic.damage(side.units[i]!, w.currentHp! - (remaining.get(w.id) ?? 0), "pvp"));
    }
    return result;
  }
  const period = (recovery?.resetHours ?? RESET_HOURS) * 60;
  function runWindow(day: number, active: Lord[], from: number, dailyVisits?: Map<number, number[]>) {
    const until = from + period;
    for (const l of active) {
      if (day > l.start || from > 0) {
        const salary = 50 + l.salary * 50;
        l.gold += salary;
        economy[l.id]!.salaryGold += salary;
      }
      shop(l, day);
      if (clinic) teams[l.id] = army(l, trial, gear?.revised);
      else trainDaily(l, day);
      // Restore the five base attacks for each missed day, at most five extra per reset.
      const extra = catchUp && from === 0 && day - l.start < l.start - 1 ? 5 : 0;
      const log = logs[l.id]!;
      log.issued += l.attacks + extra;
      const attacks = replenish(l.bank, l.attacks, extra);
      const access = availability[l.id]!;
      if (access.last === "miss") access.expiredAfterMiss += attacks.expired;
      else if (access.last === "other") access.expiredAfterOther += attacks.expired;
      else access.expiredAfterBlock += attacks.expired;
      access.last = "miss";
      l.lost += attacks.expired;
      l.bank = attacks.bank;
      if (clinic) {
        const allowance = dailyTraining(l);
        const training = replenish(log.trainingBank, allowance);
        log.trainingIssued += allowance;
        log.trainingBank = training.bank;
        log.missedTraining += training.expired;
      }
    }
    for (let i = active.length - 1; i > 0; i--) {
      const j = rng.nextInt(0, i);
      [active[i], active[j]] = [active[j]!, active[i]!];
    }
    // Assign times in stable ID order for paired trials, independent of previous battles.
    const scheduled = recovery?.fixedSchedule ? [...active].sort((a,b) => a.id - b.id) : active;
    const events = scheduled.flatMap(l => {
      const allowance = logs[l.id]!.trainingBank;
      const state = { used: new Set<number>(), blocked: -1,
        bank: l.bank, spent: l.spent, trained: totals[l.id]!.sessions, allowance };
      // Draw both gaps even for the one-visit control to match daily jitter.
      const starts = dailyVisits ? resetVisits(dailyVisits.get(l.id)!, from, until)
        : visits ? loginTimes(gaps, habits[l.id]!, 3).slice(0, visits)
        : [from + (clinic ? sessionStart(clock, recovery?.activity) % period : 0)];
      if (!starts.length) logs[l.id]!.emptyWindows++;
      return starts.flatMap((start, visit) => {
        const end = starts[visit + 1] ?? until;
        const length = clinic ? Math.min(l.bank, Math.ceil((end - start) / 5)) : 1;
        if (clinic && !visits) logs[l.id]!.afterReset += l.bank - length;
        return Array.from({ length }, (_, i) => ({ l, state, time: start + 5 * i, first: i === 0,
          visit, last: visit === starts.length - 1 }));
      });
    });
    if (clinic) events.sort((a,b) => a.time - b.time);
    for (const { l, state, time, first, visit, last } of events) {
      const { used } = state;
      const log = logs[l.id]!;
      if (state.blocked === visit || (!l.bank && (!first || !log.trainingBank))) continue;
      clinic?.advance(day * 1440 + time);
      if (clinic && first) {
        log.logins[visit]!++;
        if (log.trainingBank) {
          const missed = trainDaily(l, day, log.trainingBank, last);
          if (visit) log.retryTraining += log.trainingBank - missed;
          log.trainingBank = missed;
        }
        if (!l.bank) continue;
      }
      let attempts = clinic ? 1 : l.bank;
      while (attempts-- > 0) {
        const access = availability[l.id]!;
        access.last = "other";
        let best = Infinity;
        const choice = choices?.[l.id];
        const pool: Lord[] = [];
        for (const rival of active) {
          const gap = rival.level - l.level;
          if (rival === l || gap < -10 || gap > 15 || used.has(rival.id)) continue;
          const distance = choice ? cost(choice.profile, gap, choice.notes[rival.id], teams[l.id]!.warriors, best) : Math.abs(gap);
          // More distant candidates cannot replace the current pool.
          if (distance > best || !living(rival)) continue;
          if (distance < best) { best = distance; pool.length = 0; }
          if (distance === best) pool.push(rival);
        }
        if (!pool.length) {
          log.noTarget++;
          const inRange = active.filter(r => r !== l && r.level - l.level >= -10 && r.level - l.level <= 15);
          access.last = !inRange.length ? "outside" : inRange.every(r => used.has(r.id)) ? "exhausted" : "fallen";
          if (access.last === "outside") log.outOfRange++;
          else if (access.last === "exhausted") log.repeatsOnly++;
          else log.fallenTargets++;
          if (visits) state.blocked = visit;
          break;
        }
        if (clinic) {
          clinic.prepareArmy(l.units, teams[l.id]!.warriors, l, log, last);
          if (!living(l)) {
            logs[l.id]!.dead++;
            if (visits) state.blocked = visit;
            break;
          }
        }
        const rival = pool[rng.nextInt(0, pool.length - 1)]!;
        used.add(rival.id);
        const gap = rival.level - l.level;
        if (gap > 10) l.uphill++;
        l.bank--;
        l.spent++;
        if (visit) logs[l.id]!.retryAttacks++;
        const survivorIds: string[] | undefined = trial ? [] : undefined;
        const team = teams[l.id]!;
        const outcome = fight(l, rival, survivorIds);
        if (choice) {
          if (gap > 0) choice.higher++;
          if (gap < 0) choice.lower++;
          if (choice.notes[rival.id]) choice.known++;
          choice.notes[rival.id] = observe(outcome, teams[rival.id]!.warriors);
        }
        const versus = records[l.id]!.opponents[rival.plan]!;
        const defense = records[rival.id]!.defense;
        if (outcome === "defender_win") {
          defense.wins++;
          versus.losses++;
          continue;
        }
        if (outcome === "draw") { defense.draws++; versus.draws++; }
        else { defense.losses++; versus.wins++; }
        if (outcome === "draw") l.draws++;
        else l.wins++;
        const neutral = (outcome === "draw" ? 15 : 30) * l.level;
        const reward = Math.round(neutral * multiplier(gap));
        // The draw reward is already halved. Split the same amount in a separate warrior pool.
        if (survivorIds?.length) {
          const survivors = l.units.filter((_, i) => survivorIds.includes(team.warriors[i]!.id));
          const total = totals[l.id]!;
          sharePvpXP(survivors, reward, total.pvpXP, trial?.personalCurve);
          total.survivors += survivors.length;
          total.pvpXP += reward;
          teams[l.id] = army(l, trial, gear?.revised);
        }
        log.penalty += Math.max(0, neutral - reward);
        log.bonus += Math.max(0, reward - neutral);
        if (gap < 0) log.lowerRewards++;
        l.xp += reward;
        const gold = battleGold(reward, goldPercent);
        l.gold += gold;
        economy[l.id]!.battleGold += gold;
        // Keep the first 300 XP fixed in every curve.
        if (l.xp >= levelCost(l.level)) {
          l.level++;
          if (l.level === berserker.unlockLordLevel) l.unlock = day;
          l.points++;
          invest(l, trial);
          if (snapshot?.trace?.lordId === l.id) snapshot.trace.investment(day, from, l);
          shop(l, day);
          teams[l.id] = army(l, trial, gear?.revised);
          if (l.level === 50 || l.level === 55) gear?.onMilestone?.(teams[l.id]!, l.gold);
        }
        if (l.unlock && !l.bought && l.gold >= berserker.cost) {
          shop(l, day);
          teams[l.id] = army(l, trial, gear?.revised);
        }
      }
    }
    const trace = snapshot?.trace;
    if (trace) {
      const l = roster[trace.lordId]!;
      const log = logs[l.id]!, bag = bags?.[l.id], income = economy[l.id]!;
      trace.reset(day, from, l, {
        issued: log.trainingIssued, used: totals[l.id]!.sessions, bank: log.trainingBank,
        expired: log.missedTraining, salary: income.salaryGold, pvp: income.battleGold,
        training: totals[l.id]!.trainingIncome, healing: log.trainingGold + log.pvpGold,
        equipment: bag?.spent ?? 0, resale: bag?.proceeds ?? 0,
      });
    }
    if (visits) for (const { l, first, visit, state } of events) {
      if (!first || visit) continue;
      const log = logs[l.id]!;
      const attacks = l.spent - state.spent;
      const access = availability[l.id]!;
      access.visited++;
      access.maxOpponents += active.length - 1;
      if (access.last === "exhausted" || access.last === "outside" || access.last === "fallen") {
        access.blocked++;
        access[access.last]++;
        if (!attacks) access.empty++;
      }
      if (attacks !== state.used.size || attacks + l.bank !== state.bank || l.bank < 0 ||
          totals[l.id]!.sessions - state.trained + log.trainingBank !== state.allowance)
        throw new Error(`Invalid reset actions for lord ${l.id} on day ${day}`);
    }
  }
  for (let day = 1; day <= SEASON_DAYS; day++) {
    trainedToday.clear();
    const active = roster.filter(l => l.start <= day);
    if (period === 720 && visits) {
      // Draw once per day in stable ID order, then split the same visits across resets.
      const times = new Map(active.map(l => [l.id, loginTimes(gaps, habits[l.id]!, 3).slice(0, visits)]));
      runWindow(day, [...active], 0, times);
      runWindow(day, [...active], 720, times);
    } else {
      for (let from = 0; from < 1440; from += period) runWindow(day, [...active], from);
    }
    if (snapshot?.days.includes(day)) {
      snapshot.capture(day, active.map(l => ({ ...army(l, trial, gear?.revised, snapshot.barehand), plan: l.plan })));
    }
    for (const l of active) {
      const log = logs[l.id]!;
      if (clinic && log.trainingIssued !== totals[l.id]!.sessions + log.trainingBank + log.missedTraining)
        throw new Error("Inconsistent training balance");
      if (day === 30) {
        const record = records[l.id]!;
        record.xp30 = l.xp;
        record.battles30 = pvpRecord(l, record.defense);
      }
      if (day === 60) {
        const record = records[l.id]!;
        record.xp60 = l.xp;
        record.battles60 = pvpRecord(l, record.defense);
      }
      if (day - l.start === 3) economy[l.id]!.day4 = l.gold;
      if (day - l.start === 29) economy[l.id]!.day30 = l.gold;
      if (day - l.start === 6) l.level7 = l.level;
      if (day - l.start === 29) l.level30 = l.level;
    }
  }
  return roster.map(({units, ...l}) => ({ ...l, availability: availability[l.id]!, record: records[l.id]!, army: units.length, economy: economy[l.id]!,
    ...(clinic ? { recovery: logs[l.id]! } : {}),
    equipment: bags ? { ...bags[l.id]!, copies: undefined } : undefined,
    progression: trial ? { ...totals[l.id]!, warriors: units.map(({template, level, trainingXP, pvpXP}) =>
      ({ id: template.id, level, trainingXP, pvpXP })) } : undefined }));
}

if (import.meta.main) {
  const args = process.argv.slice(2).filter(a => !a.startsWith("--"));
  const runs = Number(args[0] ?? 1);
  const wins = args[1] === undefined ? DEFAULT_LORD_CURVE : Number(args[1]);
  const start = Number(args[2] ?? 1001);
  const catchUp = process.argv.includes("--catch-up");
  const slotsFirst = process.argv.includes("--slots-first");
  if (![runs, start, ...(typeof wins === "number" ? [wins] : [])].every(n => Number.isSafeInteger(n) && n > 0)) {
    throw new Error("Expected positive integers: runs, wins per level, starting seed");
  }
  for (const batch of [0, 10, 5] as const) {
    if (catchUp && batch === 0) continue;
    for (let seed = start; seed < start + runs; seed++) {
      const results = season(batch, seed, wins, slotsFirst, catchUp);
      console.log(JSON.stringify({ batch, seed, wins, slotsFirst, catchUp, results }));
    }
  }
}
