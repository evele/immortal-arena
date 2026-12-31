import { INITIATIVE_THRESHOLD, orderEligibleWarriors, strikeV2 } from "./engine.ts";
import { HATRED_TARGETS } from "./models-internal.ts";
import { SeededRng } from "./random.ts";
import type { BattleSide, BattleStateWarrior, Race } from "./types.ts";

type Fighter = BattleStateWarrior & {
  owner: string; index: number; raceIndex: number; received: number;
};

// Rejection sampling avoids scanning thousands of warriors per action.
// Fall back to an explicit pool when nearly everyone is ineligible.
function draw(pool: Fighter[], actor: Fighter, protect: boolean, rng: SeededRng) {
  const eligible = (w: Fighter) => w !== actor && (!protect || w.owner !== actor.owner);
  if (!pool.length) return;
  for (let i = 0; i < 6; i++) {
    const w = pool[rng.nextInt(0, pool.length - 1)]!;
    if (eligible(w) && w.id !== actor.lastFailedTargetId) return w;
  }
  const valid = pool.filter(eligible);
  if (valid.length <= 1) return valid[0];
  const choices = valid.filter(w => w.id !== actor.lastFailedTargetId);
  return choices[rng.nextInt(0, choices.length - 1)];
}

function remove(pool: Fighter[], w: Fighter, key: "index" | "raceIndex") {
  const last = pool.pop()!;
  if (last !== w) {
    last[key] = w[key];
    pool[last[key]] = last;
  }
}

// Off-chain experiment. No PvP wounds, rewards or RNG state carry across.
export function tournament(entries: BattleSide[], seed: number, protectAllies: boolean) {
  const rng = new SeededRng(seed);
  const alive: Fighter[] = [];
  const races = new Map<Race, Fighter[]>();
  const counts = new Map<string, number>();
  const ids = new Set<string>();
  if (entries.length < 2) throw new Error("Need at least two lords");
  for (const { lordId, warriors } of entries) {
    if (!warriors.length || counts.has(lordId)) throw new Error("Invalid roster");
    counts.set(lordId, warriors.length);
    for (const w of warriors) {
      if (ids.has(w.id) || w.stats.speed <= 0 || w.stats.hp <= 0) throw new Error("Invalid warrior");
      ids.add(w.id);
      const pool = races.get(w.race) ?? [];
      races.set(w.race, pool);
      const fighter: Fighter = {
        id: w.id, name: w.name, race: w.race, stats: w.stats, matchup: w.matchup,
        owner: lordId, side: "attacker", currentHp: w.stats.hp, maxHp: w.stats.hp,
        initiative: 0, lastFailedTargetId: null, received: 0, index: alive.length, raceIndex: pool.length,
      };
      pool.push(fighter);
      alive.push(fighter);
    }
  }
  const fighters = [...alive];
  const eliminated: Fighter[] = [];
  const limit = alive.length * 350;
  let actions = 0, ticks = 0, friendly = 0;
  while (alive.length > 1 && actions < limit) {
    let step = Infinity;
    for (const w of alive) step = Math.min(step, Math.ceil((INITIATIVE_THRESHOLD - w.initiative) / w.stats.speed));
    step = Math.max(1, step);
    ticks += step;
    const ready: Fighter[] = [];
    for (const w of alive) {
      w.initiative += step * w.stats.speed;
      if (w.initiative >= INITIATIVE_THRESHOLD) ready.push(w);
    }
    for (const actor of orderEligibleWarriors(ready, rng)) {
      if (actor.currentHp <= 0) continue;
      const protect = protectAllies && counts.size > 1;
      const preferred = races.get(HATRED_TARGETS[actor.race]);
      const target = (preferred && draw(preferred, actor, protect, rng)) ?? draw(alive, actor, protect, rng)!;
      if (actor.owner === target.owner && counts.size > 1) friendly++;
      target.received++;
      strikeV2(actor, target, rng);
      if (target.currentHp <= 0) {
        eliminated.push(target);
        remove(alive, target, "index");
        remove(races.get(target.race)!, target, "raceIndex");
        const remaining = counts.get(target.owner)! - 1;
        if (remaining) counts.set(target.owner, remaining);
        else counts.delete(target.owner);
      }
      if (++actions === limit || alive.length === 1) break;
    }
  }
  const winner = alive.length === 1 ? alive[0] : undefined;
  const ranking = winner ? [winner, ...eliminated.reverse()] : [];
  return { winner, ranking, actions, ticks, friendly, fighters };
}
