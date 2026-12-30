import type { Population } from "./simulate-population.ts";
import { SeededRng } from "../src/combat/random.ts";
import { assignment } from "./simulate-season.ts";

export const carePolicies = ["full", "mixed", "revive", "saver", "wait"] as const;
export type Care = typeof carePolicies[number];

// Simulation only. Shuffle within each plan without consuming game RNG.
export function assignCare(seed: number, batch: number, shift: number, population: Population = 100) {
  const rng = new SeededRng(800000 + seed * 100 + batch);
  if (population < 100) {
    // Some plans have fewer than five players. Balance care across the world.
    const ids = Array.from({length: population}, (_, i) => i);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = rng.nextInt(0, i);
      [ids[i], ids[j]] = [ids[j]!, ids[i]!];
    }
    return ids.map(i => carePolicies[(i + shift) % 5]!);
  }
  const groups = new Map<string, number[]>();
  for (let id = 0; id < population; id++) {
    const plan = Math.floor(id / 100) + "/" + assignment(id, seed, true).plan;
    if (!groups.has(plan)) groups.set(plan, []);
    groups.get(plan)!.push(id);
  }
  const byLord: Care[] = [];
  for (const ids of groups.values()) {
    for (let i = ids.length - 1; i > 0; i--) {
      const j = rng.nextInt(0, i);
      [ids[i], ids[j]] = [ids[j]!, ids[i]!];
    }
    ids.forEach((id, i) => byLord[id] = carePolicies[(i + shift) % carePolicies.length]!);
  }
  return byLord;
}
