import { season } from "./simulate-season.ts";
import type { Trial } from "./warrior-progression.ts";

const stat = process.argv[2] ?? "balanced";
if (stat !== "balanced" && stat !== "hp" && stat !== "damage" && stat !== "accuracy" && stat !== "speed") {
  throw new Error("Expected balanced, hp, damage, accuracy or speed");
}
const trial: Trial = { stat, focus: process.argv.includes("--focus") };
const seed = Number(process.argv[3] ?? 1001);
if (!Number.isSafeInteger(seed) || seed < 1) throw new Error("Expected positive starting seed");
for (const batch of [0, 10, 5] as const) {
  const results = season(batch, seed, 10, false, false, trial);
  console.log(JSON.stringify({ trial, seed, batch, results }));
}
