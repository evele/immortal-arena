import { hatesRace } from "../src/combat/models.ts";
import type { BattleOutcome, Race } from "../src/combat/types.ts";

export const profiles = ["neutral", "lower", "higher", "repeat", "strategic"] as const;
export type Profile = typeof profiles[number];
type Warrior = { race: Race; currentHp?: number };
type Note = { outcome: number; races: Race[] };
const resultWeight = 1.5;
const raceWeight = 2;

export function observe(outcome: BattleOutcome, enemies: Warrior[]): Note {
  return { outcome: outcome === "attacker_win" ? 1 : outcome === "draw" ? 0 : -1,
    races: enemies.filter(w => w.currentHp !== 0).map(w => w.race) };
}

// Lower cost wins. Memory can outweigh a small difference in lord level.
export function cost(profile: Profile, gap: number, note: Note | undefined, own: Warrior[], best = Infinity) {
  if (profile === "lower") return Math.abs(gap + 1);
  if (profile === "higher") return Math.abs(gap - 1);
  const distance = Math.abs(gap);
  if (!note || profile === "neutral") return distance;
  if (profile === "repeat") return distance - (note.outcome > 0 ? resultWeight : 0);
  const base = distance - resultWeight * note.outcome;
  // Skip the matchup only if even a favourable result cannot tie.
  if (base - raceWeight > best) return Infinity;
  let edge = 0;
  for (const w of own) for (const race of note.races) {
    if (hatesRace(w.race, race)) edge++;
    if (hatesRace(race, w.race)) edge--;
  }
  return base - raceWeight * Math.sign(edge);
}

export function targeting(profile: Profile) {
  return { profile, notes: [] as (Note | undefined)[], higher: 0, lower: 0, known: 0 };
}
