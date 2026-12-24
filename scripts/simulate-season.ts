import { STARTING_GOLD } from "../src/economy.ts";
import { inventory, outfit, policies, veteran, type Market } from "./equipment.ts";
import { recruit, shareVictory, train, trainedStats, trainingPayout, type Trial } from "./warrior-progression.ts";
import { createWarriorFromTemplate, getStrongestUnlockedTemplateForRace, getWarriorTemplateById } from "../src/combat/catalog.ts";
import { simulateV2Outcome } from "../src/combat/engine.ts";
import { SeededRng } from "../src/combat/random.ts";
import type { Race, StatLine } from "../src/combat/types.ts";
import { arrivals, threshold } from "./simulate-population.ts";
import { Infirmary, ledger, loginTimes, sessionStart, type Recovery } from "./season-recovery.ts";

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
const races: Race[] = ["Human", "Orc", "Elf", "Dwarf", "Goblin"];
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

function createLord(id: number, start: number, seed: number, expanded: boolean, orderBatch?: number) {
  const { plan, race } = assignment(id, seed, expanded);
  const starter = getStrongestUnlockedTemplateForRace(races[race]!, 1);
  const order = plan === "balanced" && orderBatch !== undefined ? balancedOrder(id, seed, orderBatch, race) : undefined;
  return { id, start, plan, race, order, units: [recruit(starter)],
    level: 1, xp: 0, gold: STARTING_GOLD - starter.cost, salary: 0, attacks: 5, training: 0, slots: 1,
    bank: 0, points: 0, attackCredit: 0, choices: 0, spent: 0, lost: 0, wins: 0, draws: 0,
    unlock: 0, bought: 0, level30: 0, level7: 0, uphill: 0 };
}
type Lord = ReturnType<typeof createLord>;

export function multiplier(gap: number) {
  return gap < -5 ? 0.5 + (gap + 5) * 0.05 : 1 + gap * 0.1;
}

export function invest(l: Pick<Lord, "plan" | "points" | "choices" | "attacks" | "salary" | "training" | "slots" | "attackCredit"> & { order?: string | undefined; units: readonly unknown[] }, trial?: Trial) {
  const plan = trial?.skipBalancedTraining && l.plan === "balanced"
    ? plans.balanced.replaceAll("T", "S") : l.order ?? expandedPlans[l.plan]!;
  while (l.points > 0) {
    const choice = plan[l.choices % plan.length];
    l.choices++;
    l.points--;
    // Rotate by points allocated. Only attack points can fund the second half of a costly attack.
    if (choice === "A") {
      const cost = l.attacks >= 25 ? 2 : 1;
      if (++l.attackCredit === cost) {
        l.attacks++;
        l.attackCredit = 0;
      }
    }
    if (choice === "S") l.salary++;
    if (choice === "W") l.slots++;
    // Store extra daily sessions, not points. Only warriors already owned count.
    if (choice === "T") l.training += l.units.length;
  }
}

export function dailyTraining(l: Pick<Lord, "training">) {
  return 5 + l.training;
}

function buy(l: Lord, day: number, slotsFirst: boolean, keep?: ReturnType<typeof recruit>) {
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
  for (let offset = 0; offset < l.slots; offset++) {
    const i = slotsFirst ? (initialCount + offset) % l.slots : offset;
    const old = l.units[i];
    if ((keep && old === keep) || old?.template.id === berserker.id) continue;
    const race = old?.template.race ?? races[(l.race + i) % 5]!;
    const next = getStrongestUnlockedTemplateForRace(race, l.level);
    if (!old && i > l.units.length) continue;
    if (next.cost > l.gold || old?.template.id === next.id) continue;
    l.gold -= next.cost;
    l.units[i] = recruit(next);
  }
}

function army(l: Lord, trial?: Trial, weaknesses = false) {
  const id = String(l.id);
  const warriors = l.units.map((unit, i) => {
    const {template, sessions} = unit;
    const w = createWarriorFromTemplate(template, id + "-" + i, template.className);
    if (trial) return { ...w, ...(weaknesses ? {matchup: unit.matchup} : {}), stats: trainedStats(unit, trial.stat, unit.equipment, trial.special) };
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

export function season(batch: 0 | 5 | 10, seed: number, winsRequired = 10, slotsFirst = false, catchUp = false, trial?: Trial, goldPercent = 50, gear?: { market: Market; armed: boolean; rotation: number; fillFirst: boolean; revised: boolean; expanded?: boolean; permute?: boolean; onMilestone?: (team: ReturnType<typeof army>, gold: number) => void }, recovery?: Recovery) {
  if (recovery && !trial) throw new Error("Timed recovery requires warrior progression");
  if (trial?.revivalCapPercent !== undefined && !recovery) throw new Error("Revival cap requires a healing tariff");
  const rng = new SeededRng(seed);
  const roster = arrivals(batch).map((day, i) => createLord(i, day, seed, gear?.expanded ?? false, gear?.permute ? batch : undefined));
  const kept: Array<ReturnType<typeof recruit> | undefined> = [];
  const bags = gear && roster.map(l => inventory(policies[(l.id + gear.rotation) % policies.length]!));
  function shop(l: Lord, day: number) {
    const bag = bags?.[l.id];
    if (!gear || !bag) return buy(l, day, slotsFirst, kept[l.id]);
    const before = [...l.units];
    // In the matched comparison fund vacant slots before allocating upgrade budgets.
    if (gear.fillFirst && !(l.unlock && !l.bought)) {
      while (l.units.length < l.slots) {
        const race = races[(l.race + l.units.length) % races.length]!;
        const next = getStrongestUnlockedTemplateForRace(race, l.level);
        if (l.gold < next.cost) {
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
    buy(l, day, slotsFirst, veteran(l.units, bag.policy));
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
  function trainDaily(l: Lord, day: number, sessions = dailyTraining(l), last = true) {
    let missed = 0;
    const strongest = trial?.focus ? l.units.reduce((a,b) => a.template.cost >= b.template.cost ? a : b) : undefined;
    if (trial?.keepFrom && l.level >= trial.keepFrom) kept[l.id] ??= strongest;
    const protectedUnit = bags && veteran(l.units, bags[l.id]!.policy);
    const target = protectedUnit ?? kept[l.id] ?? strongest;
    const total = totals[l.id]!;
    for (let i = 0; i < sessions; i++) {
      const unit = target ?? l.units[(i + day) % l.units.length]!;
      if (!trial) { unit.sessions++; continue; }
      const before = unit.xp;
      const equipment = gear?.armed ? unit.equipment : undefined;
      const battleSeed = trainingRng.nextInt(1, 0xffffffff);
      const max = clinic ? trainedStats(unit, trial.stat, equipment, trial.special).hp : 0;
      const hp = clinic?.prepare(unit, max, l, logs[l.id]!, "training", last);
      if (hp === 0) {
        if (visits && target) { missed += sessions - i; break; }
        missed++;
        continue;
      }
      const outcome = train(unit, l.level, trial.stat, battleSeed, trial.tiered, equipment,
        hp === undefined ? undefined : { currentHp: hp, remaining }, trial.adaptiveTrainer, trial.special);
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
  function fight(l: Lord, rival: Lord, winners?: string[]) {
    const sides = [l, rival];
    if (clinic) for (const side of sides) {
      teams[side.id]!.warriors.forEach((w,i) => w.currentHp = clinic.hp(side.units[i]!, w.stats.hp));
    }
    const result = simulateV2Outcome(teams[l.id]!, teams[rival.id]!, rng.nextInt(1, 0xffffffff), winners, clinic ? remaining : undefined);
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
  for (let day = 1; day <= 90; day++) {
    const active = roster.filter(l => l.start <= day);
    for (const l of active) {
      if (day > l.start) {
        const salary = 50 + l.salary * 50;
        l.gold += salary;
        economy[l.id]!.salaryGold += salary;
      }
      shop(l, day);
      if (clinic) teams[l.id] = army(l, trial, gear?.revised);
      else trainDaily(l, day);
      // Restore the five base attacks for each missed day, at most five extra per reset.
      const extra = catchUp && day - l.start < l.start - 1 ? 5 : 0;
      const available = l.bank + l.attacks + extra;
      l.lost += Math.max(0, available - 4 * l.attacks);
      l.bank = Math.min(4 * l.attacks, available);
    }
    for (let i = active.length - 1; i > 0; i--) {
      const j = rng.nextInt(0, i);
      [active[i], active[j]] = [active[j]!, active[i]!];
    }
    // Assign times in stable ID order for paired trials, independent of previous battles.
    const scheduled = recovery?.fixedSchedule ? [...active].sort((a,b) => a.id - b.id) : active;
    const events = scheduled.flatMap(l => {
      const allowance = dailyTraining(l);
      const state = { used: new Set<number>(), pending: allowance, blocked: -1,
        bank: l.bank, spent: l.spent, trained: totals[l.id]!.sessions, allowance };
      // Draw both gaps even for the one-visit control to match daily jitter.
      const starts = visits ? loginTimes(gaps, habits[l.id]!, 3).slice(0, visits)
        : [clinic ? sessionStart(clock, recovery?.activity) : 0];
      return starts.flatMap((start, visit) => {
        const end = starts[visit + 1] ?? 1440;
        const length = clinic ? Math.min(l.bank, Math.ceil((end - start) / 5)) : 1;
        if (clinic && !visits) logs[l.id]!.afterReset += l.bank - length;
        return Array.from({ length }, (_, i) => ({ l, state, time: start + 5 * i, first: i === 0,
          visit, last: visit === starts.length - 1 }));
      });
    });
    if (clinic) events.sort((a,b) => a.time - b.time);
    for (const { l, state, time, first, visit, last } of events) {
      const { used } = state;
      if (state.blocked === visit || (!l.bank && (!first || !state.pending))) continue;
      clinic?.advance(day * 1440 + time);
      if (clinic && first) {
        const log = logs[l.id]!;
        log.logins[visit]!++;
        if (state.pending) {
          const missed = trainDaily(l, day, state.pending, last);
          if (visit) log.retryTraining += state.pending - missed;
          state.pending = missed;
          if (last) log.missedTraining += missed;
        }
        if (!l.bank) continue;
      }
      let attempts = clinic ? 1 : l.bank;
      while (attempts-- > 0) {
        let best = Infinity;
        const pool: Lord[] = [];
        for (const rival of active) {
          const gap = rival.level - l.level;
          if (rival === l || gap < -10 || gap > 15 || used.has(rival.id) || !living(rival)) continue;
          const distance = Math.abs(gap);
          if (distance < best) { best = distance; pool.length = 0; }
          if (distance === best) pool.push(rival);
        }
        if (!pool.length) {
          logs[l.id]!.noTarget++;
          if (visits) state.blocked = visit;
          break;
        }
        if (clinic) {
          for (const fallen of [true, false]) {
            teams[l.id]!.warriors.forEach((w,i) => {
              const unit = l.units[i]!;
              if ((clinic.hp(unit, w.stats.hp) === 0) === fallen)
                clinic.prepare(unit, w.stats.hp, l, logs[l.id]!, "pvp", last);
            });
          }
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
        const winners: string[] | undefined = trial ? [] : undefined;
        const team = teams[l.id]!;
        const outcome = fight(l, rival, winners);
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
        const reward = Math.round((outcome === "draw" ? 15 : 30) * l.level * multiplier(gap));
        if (winners?.length) {
          const survivors = l.units.filter((_, i) => winners.includes(team.warriors[i]!.id));
          const total = totals[l.id]!;
          shareVictory(survivors, reward, total.pvpXP);
          total.survivors += survivors.length;
          total.pvpXP += reward;
          teams[l.id] = army(l, trial, gear?.revised);
        }
        l.xp += reward;
        const gold = battleGold(reward, goldPercent);
        l.gold += gold;
        economy[l.id]!.battleGold += gold;
        // Keep the first 300 XP fixed in every curve.
        if (l.xp >= 300 + (threshold(l.level) - 300) * winsRequired / 10) {
          l.level++;
          if (l.level === berserker.unlockLordLevel) l.unlock = day;
          l.points++;
          invest(l, trial);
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
    if (visits) for (const { l, first, visit, state } of events) {
      if (!first || visit) continue;
      const attacks = l.spent - state.spent;
      if (attacks !== state.used.size || attacks + l.bank !== state.bank || l.bank < 0 ||
          totals[l.id]!.sessions - state.trained + state.pending !== state.allowance)
        throw new Error(`Invalid daily actions for lord ${l.id} on day ${day}`);
    }
    for (const l of active) {
      if (day === 30) records[l.id]!.xp30 = l.xp;
      if (day === 60) records[l.id]!.xp60 = l.xp;
      if (day - l.start === 3) economy[l.id]!.day4 = l.gold;
      if (day - l.start === 29) economy[l.id]!.day30 = l.gold;
      if (day - l.start === 6) l.level7 = l.level;
      if (day - l.start === 29) l.level30 = l.level;
    }
  }
  return roster.map(({units, ...l}) => ({ ...l, record: records[l.id]!, army: units.length, economy: economy[l.id]!,
    ...(clinic ? { recovery: logs[l.id]! } : {}),
    equipment: bags ? { ...bags[l.id]!, copies: undefined } : undefined,
    progression: trial ? { ...totals[l.id]!, warriors: units.map(({template, level, trainingXP, pvpXP}) =>
      ({ id: template.id, level, trainingXP, pvpXP })) } : undefined }));
}

if (import.meta.main) {
  const args = process.argv.slice(2).filter(a => !a.startsWith("--"));
  const runs = Number(args[0] ?? 1);
  const wins = Number(args[1] ?? 10);
  const start = Number(args[2] ?? 1001);
  const catchUp = process.argv.includes("--catch-up");
  const slotsFirst = process.argv.includes("--slots-first");
  if (![runs, wins, start].every(n => Number.isSafeInteger(n) && n > 0)) {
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
