import { season } from "./simulate-season.ts";
import type { Trial } from "./warrior-progression.ts";

const seed = Number(process.argv[2]);
if (!Number.isSafeInteger(seed) || seed < 1) throw new Error("Expected a positive seed");
const variants: Record<string, Trial> = {
  tiers: { stat: "balanced", focus: true, tiered: true },
  keep: { stat: "balanced", focus: true, tiered: true, keepFrom: 30 },
  zero: { stat: "balanced", focus: true, tiered: true, keepFrom: 30, skipBalancedTraining: true },
};
for (const [variant, trial] of Object.entries(variants)) {
  for (const batch of [0, 10, 5] as const) {
    const results = season(batch, seed, 10, false, false, trial);
    for (const lord of results) {
      if (variant === "zero" && lord.plan === "balanced" && lord.training !== 0) throw new Error("Unexpected training point");
      const best = lord.progression!.warriors.reduce((a,b) => a.level >= b.level ? a : b);
      console.log(JSON.stringify({ variant, seed, batch, plan: lord.plan, level: lord.level, best }));
    }
  }
}
