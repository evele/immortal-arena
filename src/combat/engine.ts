import { renderLogEvents } from "./logs.ts";
import { buildV2Model, hatesRace } from "./models.ts";
import { SeededRng } from "./random.ts";
import type {
  BattleInput,
  BattleMetrics,
  BattleResult,
  BattleSide,
  BattleStateWarrior,
  BattleOutcome,
  CombatModel,
  LogEvent,
  SideId,
} from "./types.ts";

export const INITIATIVE_THRESHOLD = 300;
const HATRED_HIT_CHANCE_BONUS = 25;
const HATRED_DAMAGE_MULTIPLIER = 1.25;
const HATRED_ADDITIVE_DAMAGE_RATE = 0.25;
export const DEFENDER_SPEED_EVASION_RATE = 0.2;
export const DEFENDER_AGILITY_EVASION_RATE = 2;
export const LINEAR_HIT_BASE = 60;
export const LINEAR_HIT_STEP = 1;
export const DAMAGE_ROLL_MIN_MULTIPLIER = 0.8;
export const DAMAGE_ROLL_MAX_MULTIPLIER = 1.2;
const DEFENSE_EFFECTIVE_RATE = 1;
const DIMINISHING_DEFENSE_SCALE = 45;
// Disabled during the Defense balance pass so frequent attackers receive no extra true damage.
export const ARMOR_CHIP_ENABLED = false;
const ARMOR_CHIP_LANDED_HITS = 3;
const ARMOR_CHIP_DAMAGE = 1;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function buildBattleSide(side: BattleSide, sideId: SideId): BattleStateWarrior[] {
  return side.warriors.map((warrior) => ({
    id: warrior.id,
    matchup: warrior.matchup,
    name: warrior.name,
    race: warrior.race,
    side: sideId,
    currentHp: clamp(warrior.currentHp ?? warrior.stats.hp, 0, warrior.stats.hp),
    maxHp: warrior.stats.hp,
    stats: { ...warrior.stats },
    initiative: 0,
    lastFailedTargetId: null,
  }));
}

const MAX_V2_ACTIONS = 350;
// Keep the original slope (double the base at level 55) through level 70.
export function scaledActionLimit(attackerLevel: number, defenderLevel: number, startingFighters: number): number {
  const level = clamp((attackerLevel + defenderLevel) / 2, 1, 70);
  const armySize = Math.max(1, startingFighters / 2);
  const starterBudget = 30 + 20 * (armySize - 1);
  return Math.min(MAX_V2_ACTIONS, Math.round(starterBudget * (1 + (level - 1) / 54)));
}

function buildActionLimit(input: BattleInput, startingFighters: number, model: CombatModel): number {
  const attackerLevel = input.attacker.level ?? 1;
  const defenderLevel = input.defender.level ?? 1;
  if (model.actionLimitPolicy === "scaled350") {
    return scaledActionLimit(attackerLevel, defenderLevel, startingFighters);
  }
  const duelLimit = 100 + Math.max(0, (attackerLevel + defenderLevel - 2) * 2);
  // Each additional living fighter adds half a duel, including in uneven battles.
  return duelLimit * Math.max(1, startingFighters / 2);
}

function livingWarriors(warriors: BattleStateWarrior[]): BattleStateWarrior[] {
  return warriors.filter((warrior) => warrior.currentHp > 0);
}

function totalRemainingHp(warriors: BattleStateWarrior[]): number {
  return warriors.reduce((sum, warrior) => sum + warrior.currentHp, 0);
}

export function orderEligibleWarriors<T extends BattleStateWarrior>(eligible: T[], rng: SeededRng): T[] {
  const byStats = [...eligible].sort((left, right) => {
    if (right.initiative !== left.initiative) {
      return right.initiative - left.initiative;
    }
    if (right.stats.speed !== left.stats.speed) {
      return right.stats.speed - left.stats.speed;
    }
    return left.id.localeCompare(right.id);
  });

  const ordered: T[] = [];

  for (let index = 0; index < byStats.length; ) {
    const start = index;
    const current = byStats[index]!;

    while (
      index < byStats.length &&
      byStats[index]!.initiative === current.initiative &&
      byStats[index]!.stats.speed === current.stats.speed
    ) {
      index += 1;
    }

    const group = byStats.slice(start, index);
    if (group.length === 1) {
      ordered.push(group[0]!);
      continue;
    }

    const randomized = group
      .map((warrior) => ({ warrior, tieValue: rng.nextFloat() }))
      .sort((left, right) => {
        if (right.tieValue !== left.tieValue) {
          return right.tieValue - left.tieValue;
        }
        return left.warrior.id.localeCompare(right.warrior.id);
      });

    for (const entry of randomized) {
      ordered.push(entry.warrior);
    }
  }

  return ordered;
}

function selectTarget(attacker: BattleStateWarrior, warriors: BattleStateWarrior[], rng: SeededRng): BattleStateWarrior {
  const candidates: BattleStateWarrior[] = [];
  let prioritizing = false;
  for (const warrior of warriors) {
    if (warrior.side === attacker.side || warrior.currentHp <= 0) continue;
    const preferred = hatesRace(attacker.race, warrior.race);
    if (preferred && !prioritizing) {
      candidates.length = 0;
      prioritizing = true;
    }
    if (preferred || !prioritizing) candidates.push(warrior);
  }

  if (candidates.length === 0) {
    throw new Error(`No living targets available for ${attacker.name}`);
  }

  // A failed attack never overrides racial priority or removes the only option.
  if (candidates.length > 1 && attacker.lastFailedTargetId !== null) {
    const previous = candidates.findIndex(w => w.id === attacker.lastFailedTargetId);
    if (previous >= 0) candidates.splice(previous, 1);
  }
  return candidates[rng.nextInt(0, candidates.length - 1)]!;
}

function resolveHitChance(attacker: BattleStateWarrior, defender: BattleStateWarrior, model: CombatModel): number {
  const hatredHitBonus = hatesRace(attacker.race, defender.race) ? HATRED_HIT_CHANCE_BONUS : 0;
  const agilityEvasionRate = model.agilityEvasionRate ?? DEFENDER_AGILITY_EVASION_RATE;
  const speedEvasionRate = model.speedEvasionRate ?? DEFENDER_SPEED_EVASION_RATE;
  const defenderEvasion = defender.stats.agility * agilityEvasionRate + defender.stats.speed * speedEvasionRate;

  if (model.hitResolution === "D") {
    const hitStep = model.linearHitStep ?? LINEAR_HIT_STEP;
    return clamp(LINEAR_HIT_BASE + (attacker.stats.accuracy - defenderEvasion) * hitStep + hatredHitBonus, 10, 90);
  }

  const total = attacker.stats.accuracy + defenderEvasion;
  const rawChance = total === 0 ? 50 : (attacker.stats.accuracy / total) * 100;
  return clamp(rawChance + hatredHitBonus, 10, 90);
}

function rollDamage(attacker: BattleStateWarrior, model: CombatModel, rng: SeededRng): number {
  if (model.damageRoll === "F") {
    const minMultiplier = model.damageRollMinMultiplier ?? DAMAGE_ROLL_MIN_MULTIPLIER;
    const maxMultiplier = model.damageRollMaxMultiplier ?? DAMAGE_ROLL_MAX_MULTIPLIER;
    const minRolledDamage = Math.max(1, Math.floor(attacker.stats.damage * minMultiplier));
    const maxRolledDamage = Math.max(minRolledDamage, Math.ceil(attacker.stats.damage * maxMultiplier));
    return rng.nextInt(minRolledDamage, maxRolledDamage);
  }

  const bonusDamage = rng.nextInt(0, Math.ceil(attacker.stats.damage / 2));
  return attacker.stats.damage + bonusDamage;
}

function applyHatred(rolledDamage: number, attacker: BattleStateWarrior, defender: BattleStateWarrior, model: CombatModel): { adjustedDamage: number; hatredApplied: boolean } {
  if (!hatesRace(attacker.race, defender.race)) {
    return { adjustedDamage: rolledDamage, hatredApplied: false };
  }

  if (model.hatred === "I") {
    return { adjustedDamage: Math.ceil(rolledDamage * HATRED_DAMAGE_MULTIPLIER), hatredApplied: true };
  }

  return {
    adjustedDamage: rolledDamage + Math.ceil(attacker.stats.damage * HATRED_ADDITIVE_DAMAGE_RATE),
    hatredApplied: true,
  };
}

// Trial: a matching weapon bypasses one quarter of the armour item's Defense only.
export function effectiveDefense(attacker: Pick<BattleStateWarrior, "matchup">, defender: Pick<BattleStateWarrior, "stats" | "matchup">) {
  const armour = defender.matchup?.armour;
  if (!armour || attacker.matchup?.weapon !== armour.weakTo) return defender.stats.defense;
  return defender.stats.defense - Math.min(defender.stats.defense, armour.defense) * 0.25;
}

function applyDefense(adjustedDamage: number, attacker: BattleStateWarrior, defender: BattleStateWarrior, model: CombatModel): number {
  if (model.defenseResolution === "H") {
    return Math.max(0, adjustedDamage - defender.stats.defense * DEFENSE_EFFECTIVE_RATE);
  }

  const defenseScale = model.diminishingDefenseScale ?? DIMINISHING_DEFENSE_SCALE;
  return Math.floor((adjustedDamage * defenseScale) / (effectiveDefense(attacker, defender) + defenseScale));
}

function buildOutcome(
  outcome: BattleOutcome,
  input: BattleInput,
  metrics: BattleMetrics,
  actionLimit: number,
  actionCount: number,
  events: LogEvent[],
): BattleResult {
  const winnerLordName =
    outcome === "attacker_win"
      ? input.attacker.lordName
      : outcome === "defender_win"
        ? input.defender.lordName
        : undefined;

  if (outcome === "attacker_win") {
    events.push({ type: "battle_victory", winnerLordName: input.attacker.lordName, loserLordName: input.defender.lordName });
  } else if (outcome === "defender_win") {
    events.push({ type: "battle_victory", winnerLordName: input.defender.lordName, loserLordName: input.attacker.lordName });
  } else {
    events.push({ type: "battle_tie", attackerLordName: input.attacker.lordName, defenderLordName: input.defender.lordName });
  }

  return {
    modelCode: input.modelCode,
    seed: input.seed,
    outcome,
    actionLimit,
    actionCount,
    metrics,
    logEvents: events,
    logLines: renderLogEvents(events, {
      attackerLordName: input.attacker.lordName,
      defenderLordName: input.defender.lordName,
    }),
    ...(winnerLordName ? { winnerLordName } : {}),
  };
}

export function simulateBattle(input: BattleInput, model: CombatModel): BattleResult {
  const rng = new SeededRng(input.seed);
  const warriors = [
    ...buildBattleSide(input.attacker, "attacker"),
    ...buildBattleSide(input.defender, "defender"),
  ];
  const actionLimit = buildActionLimit(input, livingWarriors(warriors).length, model);
  const events: LogEvent[] = [];
  const actionActors: string[] = [];
  const landedHitCounts = new Map<string, number>();
  let actionCount = 0;
  let preventedActions = 0;
  let drawPendingAtEndOfTick = false;
  let attackerDamageDealt = 0;
  let defenderDamageDealt = 0;
  let highestSingleHit = 0;
  let attackerKills = 0;
  let defenderKills = 0;
  const attackerTargetSelections = new Map<string, number>();
  const defenderTargetSelections = new Map<string, number>();
  let firstDefeatAction: number | undefined;

  while (true) {
    const attackersAlive = livingWarriors(warriors.filter((warrior) => warrior.side === "attacker"));
    const defendersAlive = livingWarriors(warriors.filter((warrior) => warrior.side === "defender"));

    if (attackersAlive.length === 0) {
      const metrics = buildMetrics(
        warriors,
        actionCount,
        events,
        preventedActions,
        actionActors,
        attackerDamageDealt,
        defenderDamageDealt,
        highestSingleHit,
        attackerKills,
        defenderKills,
        attackerTargetSelections,
        defenderTargetSelections,
        firstDefeatAction,
      );
      return buildOutcome("defender_win", input, metrics, actionLimit, actionCount, events);
    }

    if (defendersAlive.length === 0) {
      const metrics = buildMetrics(
        warriors,
        actionCount,
        events,
        preventedActions,
        actionActors,
        attackerDamageDealt,
        defenderDamageDealt,
        highestSingleHit,
        attackerKills,
        defenderKills,
        attackerTargetSelections,
        defenderTargetSelections,
        firstDefeatAction,
      );
      return buildOutcome("attacker_win", input, metrics, actionLimit, actionCount, events);
    }

    for (const warrior of warriors) {
      if (warrior.currentHp > 0) {
        warrior.initiative += warrior.stats.speed;
      }
    }

    const eligible = orderEligibleWarriors(
      warriors.filter((warrior) => warrior.currentHp > 0 && warrior.initiative >= INITIATIVE_THRESHOLD),
      rng,
    );

    if (eligible.length === 0) {
      continue;
    }

    drawPendingAtEndOfTick = false;

    for (const actor of eligible) {
      if (actor.currentHp <= 0) {
        preventedActions += 1;
        continue;
      }

      const livingEnemies = warriors.filter((warrior) => warrior.side !== actor.side && warrior.currentHp > 0);
      if (livingEnemies.length === 0) {
        break;
      }

      actionActors.push(actor.id);
      actionCount += 1;

      const target = selectTarget(actor, warriors, rng);
      const hpBefore = target.currentHp;
      if (actor.side === "attacker") {
        incrementSelectionCount(attackerTargetSelections, target.id);
      } else {
        incrementSelectionCount(defenderTargetSelections, target.id);
      }
      const hitChance = resolveHitChance(actor, target, model);
      const hitRoll = rng.nextFloat() * 100;

      if (hitRoll > hitChance) {
        events.push({ type: "miss", attackerName: actor.name, defenderName: target.name });
      } else {
        const rolledDamage = rollDamage(actor, model, rng);
        const { adjustedDamage, hatredApplied } = applyHatred(rolledDamage, actor, target, model);
        const defendedDamage = applyDefense(adjustedDamage, actor, target, model);
        let finalDamage = defendedDamage;
        const fullyAbsorbed =
          model.defenseResolution === "H" &&
          defendedDamage === 0 &&
          adjustedDamage < target.stats.defense * DEFENSE_EFFECTIVE_RATE;
        const armorChipApplied = ARMOR_CHIP_ENABLED && incrementLandedHitCount(landedHitCounts, target.id) >= ARMOR_CHIP_LANDED_HITS;

        if (armorChipApplied) {
          landedHitCounts.set(target.id, 0);
          finalDamage += ARMOR_CHIP_DAMAGE;
        }

        if (finalDamage > highestSingleHit) {
          highestSingleHit = finalDamage;
        }
        if (actor.side === "attacker") {
          attackerDamageDealt += finalDamage;
        } else {
          defenderDamageDealt += finalDamage;
        }

        target.currentHp = Math.max(0, target.currentHp - finalDamage);

        if (defendedDamage === 0 && armorChipApplied) {
          events.push({
            type: "armor_chip",
            attackerName: actor.name,
            defenderName: target.name,
            damage: finalDamage,
            defenderHpLeft: target.currentHp,
            wasFullAbsorption: fullyAbsorbed,
          });
        } else if (finalDamage === 0) {
          if (fullyAbsorbed) {
            events.push({ type: "full_absorption", attackerName: actor.name, defenderName: target.name });
          } else {
            events.push({ type: "zero_damage", attackerName: actor.name, defenderName: target.name });
          }
        } else if (hatredApplied) {
          events.push({
            type: "hatred_hit",
            attackerName: actor.name,
            defenderName: target.name,
            damage: finalDamage,
            defenderHpLeft: target.currentHp,
            ...(armorChipApplied ? { armorChipDamage: ARMOR_CHIP_DAMAGE } : {}),
          });
        } else {
          events.push({
            type: "normal_hit",
            attackerName: actor.name,
            defenderName: target.name,
            damage: finalDamage,
            defenderHpLeft: target.currentHp,
            ...(armorChipApplied ? { armorChipDamage: ARMOR_CHIP_DAMAGE } : {}),
          });
        }

        if (target.currentHp === 0) {
          if (firstDefeatAction === undefined) {
            firstDefeatAction = actionCount;
          }
          if (actor.side === "attacker") {
            attackerKills += 1;
          } else {
            defenderKills += 1;
          }
          events.push({ type: "warrior_defeat", warriorName: target.name });
        }
      }

      actor.lastFailedTargetId = target.currentHp === hpBefore ? target.id : null;
      if (model.turnFrequency === "A") {
        actor.initiative -= INITIATIVE_THRESHOLD;
      } else {
        actor.initiative = 0;
      }

      const attackersStillAlive = livingWarriors(warriors.filter((warrior) => warrior.side === "attacker"));
      const defendersStillAlive = livingWarriors(warriors.filter((warrior) => warrior.side === "defender"));

      if (attackersStillAlive.length === 0) {
        const metrics = buildMetrics(
          warriors,
          actionCount,
          events,
          preventedActions,
          actionActors,
          attackerDamageDealt,
          defenderDamageDealt,
          highestSingleHit,
          attackerKills,
          defenderKills,
          attackerTargetSelections,
          defenderTargetSelections,
          firstDefeatAction,
        );
        return buildOutcome("defender_win", input, metrics, actionLimit, actionCount, events);
      }

      if (defendersStillAlive.length === 0) {
        const metrics = buildMetrics(
          warriors,
          actionCount,
          events,
          preventedActions,
          actionActors,
          attackerDamageDealt,
          defenderDamageDealt,
          highestSingleHit,
          attackerKills,
          defenderKills,
          attackerTargetSelections,
          defenderTargetSelections,
          firstDefeatAction,
        );
        return buildOutcome("attacker_win", input, metrics, actionLimit, actionCount, events);
      }

      if (actionCount >= actionLimit) {
        if (model.defeatDraw === "K" || (model.actionLimitPolicy === "scaled350" && actionCount >= MAX_V2_ACTIONS)) {
          const metrics = buildMetrics(
            warriors,
            actionCount,
            events,
            preventedActions,
            actionActors,
            attackerDamageDealt,
            defenderDamageDealt,
            highestSingleHit,
            attackerKills,
            defenderKills,
            attackerTargetSelections,
            defenderTargetSelections,
            firstDefeatAction,
          );
          return buildOutcome("draw", input, metrics, actionLimit, actionCount, events);
        }

        drawPendingAtEndOfTick = true;
      }
    }

    if (drawPendingAtEndOfTick) {
      const metrics = buildMetrics(
        warriors,
        actionCount,
        events,
        preventedActions,
        actionActors,
        attackerDamageDealt,
        defenderDamageDealt,
        highestSingleHit,
        attackerKills,
        defenderKills,
        attackerTargetSelections,
        defenderTargetSelections,
        firstDefeatAction,
      );
      return buildOutcome("draw", input, metrics, actionLimit, actionCount, events);
    }
  }
}

function buildMetrics(
  warriors: BattleStateWarrior[],
  actionCount: number,
  events: LogEvent[],
  preventedActions: number,
  actionActors: string[],
  attackerDamageDealt: number,
  defenderDamageDealt: number,
  highestSingleHit: number,
  attackerKills: number,
  defenderKills: number,
  attackerTargetSelections: Map<string, number>,
  defenderTargetSelections: Map<string, number>,
  firstDefeatAction: number | undefined,
): BattleMetrics {
  let misses = 0;
  let landedHits = 0;
  let zeroDamageHits = 0;
  let fullAbsorptions = 0;
  let armorChipHits = 0;
  let armorChipDamage = 0;
  let hatredHits = 0;
  let repeatedTurns = 0;
  let maxActorStreak = 0;
  let currentActorStreak = 0;
  let previousActorId: string | undefined;

  for (const event of events) {
    switch (event.type) {
      case "miss":
        misses += 1;
        break;
      case "normal_hit":
        landedHits += 1;
        if (event.armorChipDamage !== undefined) {
          armorChipHits += 1;
          armorChipDamage += event.armorChipDamage;
        }
        break;
      case "zero_damage":
        landedHits += 1;
        zeroDamageHits += 1;
        break;
      case "full_absorption":
        landedHits += 1;
        fullAbsorptions += 1;
        break;
      case "armor_chip":
        landedHits += 1;
        if (event.wasFullAbsorption) {
          fullAbsorptions += 1;
        } else {
          zeroDamageHits += 1;
        }
        armorChipHits += 1;
        armorChipDamage += event.damage;
        break;
      case "hatred_hit":
        landedHits += 1;
        hatredHits += 1;
        if (event.armorChipDamage !== undefined) {
          armorChipHits += 1;
          armorChipDamage += event.armorChipDamage;
        }
        break;
      default:
        break;
    }
  }

  for (let index = 1; index < actionActors.length; index += 1) {
    if (actionActors[index] === actionActors[index - 1]) {
      repeatedTurns += 1;
    }
  }

  for (const actorId of actionActors) {
    if (actorId === previousActorId) {
      currentActorStreak += 1;
    } else {
      previousActorId = actorId;
      currentActorStreak = 1;
    }
    if (currentActorStreak > maxActorStreak) {
      maxActorStreak = currentActorStreak;
    }
  }

  const attackerTargetFocus = computeTargetFocus(attackerTargetSelections);
  const defenderTargetFocus = computeTargetFocus(defenderTargetSelections);

  return {
    actions: actionCount,
    misses,
    landedHits,
    zeroDamageHits,
    fullAbsorptions,
    armorChipHits,
    armorChipDamage,
    hatredHits,
    preventedActions,
    repeatedTurns,
    maxActorStreak,
    ...(firstDefeatAction !== undefined ? { firstDefeatAction } : {}),
    attackerDamageDealt,
    defenderDamageDealt,
    highestSingleHit,
    attackerKills,
    defenderKills,
    attackerTargetFocus,
    defenderTargetFocus,
    attackerRemainingHp: totalRemainingHp(warriors.filter((warrior) => warrior.side === "attacker")),
    defenderRemainingHp: totalRemainingHp(warriors.filter((warrior) => warrior.side === "defender")),
  };
}

function incrementSelectionCount(counts: Map<string, number>, targetId: string): void {
  counts.set(targetId, (counts.get(targetId) ?? 0) + 1);
}

function incrementLandedHitCount(counts: Map<string, number>, targetId: string): number {
  const nextCount = (counts.get(targetId) ?? 0) + 1;
  counts.set(targetId, nextCount);
  return nextCount;
}

function computeTargetFocus(counts: Map<string, number>): number {
  let totalSelections = 0;
  let maxSelections = 0;

  for (const count of counts.values()) {
    totalSelections += count;
    if (count > maxSelections) {
      maxSelections = count;
    }
  }

  if (totalSelections === 0) {
    return 0;
  }

  return maxSelections / totalSelections;
}

// Batch V2 experiments need only the result. Skip empty ticks without consuming
// randomness and reuse the engine's ordering, targeting and damage rules.
const seasonModel = buildV2Model();
export function strikeV2(actor: BattleStateWarrior, target: BattleStateWarrior, rng: SeededRng) {
  actor.initiative -= INITIATIVE_THRESHOLD;
  const hit = rng.nextFloat() * 100 <= resolveHitChance(actor, target, seasonModel);
  const damage = hit ? applyDefense(
    applyHatred(rollDamage(actor, seasonModel, rng), actor, target, seasonModel).adjustedDamage,
    actor, target, seasonModel) : 0;
  target.currentHp -= damage;
  actor.lastFailedTargetId = damage === 0 ? target.id : null;
  return hit;
}

export function simulateV2Outcome(attacker: BattleSide, defender: BattleSide, seed: number, survivingAttackerIds?: string[], remainingHp?: Map<string, number>,
  defenseRolls?: { attempts: number; misses: number }): BattleOutcome {
  if (defenseRolls) defenseRolls.attempts = defenseRolls.misses = 0;
  if (survivingAttackerIds) survivingAttackerIds.length = 0;
  const rng = new SeededRng(seed);
  const alive = livingWarriors([...buildBattleSide(attacker, "attacker"), ...buildBattleSide(defender, "defender")]);
  // Batch studies may carry wounds forward. Absent IDs are defeated or already at zero.
  if (remainingHp) {
    remainingHp.clear();
    for (const w of alive) remainingHp.set(w.id, w.currentHp);
  }
  const limit = scaledActionLimit(attacker.level ?? 1, defender.level ?? 1, alive.length);
  let attackers = alive.filter(w => w.side === "attacker").length;
  let defenders = alive.length - attackers;
  if (!attackers) return "defender_win";
  function finish(outcome: "attacker_win" | "draw"): BattleOutcome {
    if (survivingAttackerIds) {
      for (const w of alive) if (w.side === "attacker") survivingAttackerIds.push(w.id);
    }
    return outcome;
  }
  if (!defenders) return finish("attacker_win");
  let actions = 0;
  while (actions < limit) {
    let ticks = Infinity;
    for (const w of alive) ticks = Math.min(ticks, Math.ceil((INITIATIVE_THRESHOLD - w.initiative) / w.stats.speed));
    if (!Number.isFinite(ticks)) throw new Error("No active warrior can act");
    const ready: BattleStateWarrior[] = [];
    for (const w of alive) {
      w.initiative += Math.max(1, ticks) * w.stats.speed;
      if (w.initiative >= INITIATIVE_THRESHOLD) ready.push(w);
    }
    for (const actor of ready.length === 1 ? ready : orderEligibleWarriors(ready, rng)) {
      if (actor.currentHp <= 0) continue;
      const target = selectTarget(actor, alive, rng);
      const hit = strikeV2(actor, target, rng);
      if (defenseRolls && actor.side === "defender") {
        defenseRolls.attempts++;
        if (!hit) defenseRolls.misses++;
      }
      if (hit) {
        if (remainingHp) {
          if (target.currentHp > 0) remainingHp.set(target.id, target.currentHp);
          else remainingHp.delete(target.id);
        }
        if (target.currentHp <= 0) {
          alive.splice(alive.indexOf(target), 1);
          if (target.side === "attacker" && --attackers === 0) return "defender_win";
          if (target.side === "defender" && --defenders === 0) return finish("attacker_win");
        }
      }
      if (++actions === limit) return finish("draw");
    }
  }
  return finish("draw");
}
