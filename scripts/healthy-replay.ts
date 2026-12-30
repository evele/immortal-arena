import { simulateV2Outcome } from "../src/combat/engine.ts";
import type { BattleSide } from "../src/combat/types.ts";

function restored(side: BattleSide): BattleSide {
  return { ...side, warriors: side.warriors.map(w => ({ ...w, currentHp: w.stats.hp })) };
}

export function healthyReplay() {
  const counts: Record<string, { fights: number; draws: number }> = {};
  // Replay independently, including fallen warriors. Never change season HP or draw another seed.
  function record(attacker: BattleSide, defender: BattleSide, seed: number) {
    const result = simulateV2Outcome(restored(attacker), restored(defender), seed);
    const level = attacker.level ?? 1;
    const band = level > 50 ? "51+" : String(Math.ceil(level / 10) * 10);
    for (const key of ["all", band, attacker.level === defender.level ? "same" : "different"]) {
      const group = counts[key] ??= { fights: 0, draws: 0 };
      group.fights++;
      if (result === "draw") group.draws++;
    }
  }
  return { counts, record };
}
