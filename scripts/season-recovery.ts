import type { BattleSide } from "../src/combat/types.ts";
import { healingCost, treatment } from "./study-apothecary.ts";
import type { Warrior } from "./warrior-progression.ts";
import type { SeededRng } from "../src/combat/random.ts";

export type Activity = { peakHour: number; sigmaHours: number; visits?: 1 | 3 };

export function sessionStart(clock: SeededRng, activity?: Activity) {
  if (!activity) return clock.nextFloat() * 60;
  // Box–Muller, wrapped around the daily reset so peaks can straddle midnight.
  const z = Math.sqrt(-2 * Math.log1p(-clock.nextFloat())) * Math.cos(2 * Math.PI * clock.nextFloat());
  const minute = (activity.peakHour + activity.sigmaHours * z) * 60;
  return ((minute % 1440) + 1440) % 1440;
}

export function loginTimes(clock: SeededRng, habit: number, visits: 1 | 3) {
  const first = (habit + clock.nextInt(-30, 30) + 1440) % 1440;
  const times = [first];
  for (let i = 1; i < visits; i++) {
    const next = times[i - 1]! + clock.nextInt(120, 300);
    if (next >= 1440) break;
    times.push(next);
  }
  return times;
}

export function resetVisits(times: number[], start: number, end: number) {
  return times.filter(t => t >= start && t < end);
}

export type Recovery = {
  replay?: (attacker: BattleSide, defender: BattleSide, seed: number) => void;
  resetHours?: 12 | 24;
  byLord?: readonly Exclude<Recovery["policy"], "control">[] | undefined;
  activity?: Activity;
  fixedSchedule?: boolean;
  trainingDamage?: boolean;
  interval: 15 | 30 | 60;
  hpPerGold: 2 | 3 | 4 | 8 | 16;
  policy: "control" | "wait" | "revive" | "full" | "mixed" | "saver";
};

export function ledger() {
  return { emptyWindows: 0, trainingBank: 0, trainingIssued: 0, issued: 0, penalty: 0, bonus: 0, lowerRewards: 0, outOfRange: 0, repeatsOnly: 0, fallenTargets: 0,
    trainingGold: 0, pvpGold: 0, short: 0, missedTraining: 0, dead: 0, noTarget: 0,
    vsWounded: 0, wonVsWounded: 0, afterReset: 0, logins: [0,0,0],
    retryAttacks: 0, retryTraining: 0 };
}

// Recruits can change slots. Keep wounds on the individual, never on the slot.
export class Infirmary {
  private wounds = new Map<Warrior, { training: number; pvp: number }>();
  private period = -1;

  constructor(readonly rules: Recovery) {}

  advance(minute: number) {
    const period = Math.floor(minute / this.rules.interval);
    if (period !== this.period) this.wounds.clear();
    this.period = period;
  }

  hp(unit: Warrior, max: number) {
    const wound = this.wounds.get(unit);
    return wound ? max - wound.training - wound.pvp : max;
  }

  damage(unit: Warrior, amount: number, source: "training" | "pvp") {
    if (!amount || this.rules.policy === "control" ||
        (source === "training" && this.rules.trainingDamage === false)) return;
    const wound = this.wounds.get(unit) ?? { training: 0, pvp: 0 };
    wound[source] += amount;
    this.wounds.set(unit, wound);
  }

  private policy(id: number | undefined, action: "training" | "pvp", lastVisit: boolean) {
    const care = id === undefined ? this.rules.policy : this.rules.byLord?.[id] ?? this.rules.policy;
    return care === "saver" ? (lastVisit ? "full" : "wait")
      : care === "mixed" ? (action === "training" ? "revive" : "full") : care;
  }

  prepareArmy(units: readonly Warrior[], warriors: readonly { stats: { hp: number } }[],
              lord: { gold: number; id?: number }, log: ReturnType<typeof ledger>, lastVisit = true) {
    const policy = this.policy(lord.id, "pvp", lastVisit);
    if (policy === "wait" || policy === "control") return;
    if (policy === "full") {
      // Check the entire order before spending gold or clearing any wounds.
      const bill = units.reduce((sum, unit) => {
        const wound = this.wounds.get(unit);
        return sum + (wound ? healingCost(wound.training + wound.pvp, this.rules.hpPerGold) : 0);
      }, 0);
      if (bill > lord.gold) {
        log.short++;
        return;
      }
    }
    // Revive-only policies request individual treatments for fallen warriors.
    units.forEach((unit, i) => this.prepare(unit, warriors[i]!.stats.hp, lord, log, "pvp", lastVisit));
  }

  prepare(unit: Warrior, max: number, lord: { gold: number; id?: number }, log: ReturnType<typeof ledger>, action: "training" | "pvp", lastVisit = true) {
    const wound = this.wounds.get(unit);
    if (!wound) return max;
    const hp = this.hp(unit, max);
    const policy = this.policy(lord.id, action, lastVisit);
    if (policy === "control" || policy === "wait" || (policy === "revive" && hp > 0)) return hp;
    const { cost } = treatment(hp, max, lord.gold, policy, this.rules.hpPerGold);
    if (!cost) {
      log.short++;
      return hp;
    }
    lord.gold -= cost;
    // Round the invoice once, then split it by damage origin, not next action.
    const training = Math.round(cost * wound.training / (max - hp));
    log.trainingGold += training;
    log.pvpGold += cost - training;
    this.wounds.delete(unit);
    return max;
  }
}
