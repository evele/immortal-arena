import { readMarket } from "./equipment.ts";
import { season } from "./simulate-season.ts";
import { standings } from "./report-standings.ts";
import type { Activity, Recovery } from "./season-recovery.ts";
import { STARTING_GOLD } from "../src/economy.ts";

const full: Recovery = { interval: 15, hpPerGold: 4, policy: "full", fixedSchedule: true };
const stages = {
  A: undefined,
  B: { ...full, policy: "control" },
  C: { ...full, policy: "wait", trainingDamage: false },
  D: { ...full, policy: "wait" },
  E: full,
} satisfies Record<string, Recovery | undefined>;
export const matrix = [false,true].flatMap(armed => [1001,1002,1003].flatMap(seed =>
  ([0,5,10] as const).flatMap(batch => [0,1,2].flatMap(rotation =>
    (Object.keys(stages) as (keyof typeof stages)[]).map(stage => ({ stage, seed, batch, rotation, armed }))))));

export function run(world: typeof matrix[number], market: ReturnType<typeof readMarket>, activity?: Activity,
  hpPerGold: Recovery["hpPerGold"] = full.hpPerGold, care?: "full" | "revive" | "saver", trainingGoldPercent = 0,
  adaptiveTrainer = false, cap?: number, capReferenceHpPerGold = hpPerGold) {
  const { stage, seed, batch, rotation, armed } = world;
  const roster = season(batch, seed, 10, false, false, { focus: true, stat: "balanced", trainingGoldPercent,
    adaptiveTrainer, ...(cap === undefined ? {} : { revivalCapPercent: cap, capReferenceHpPerGold }) }, 50,
    { market, armed, rotation, fillFirst: true, revised: true },
    stage === "A" ? undefined : { ...stages[stage], hpPerGold, ...(activity ? { activity } : {}),
      ...(stage === "E" && care ? { policy: care } : {}) });
  const ranked = standings(roster.map(l => {
    const p = l.progression!, bag = l.equipment!;
    const retained = p.warriors.reduce((sum,w) => sum + w.trainingXP + w.pvpXP, 0);
    if (retained + bag.lostXP !== p.trainingXP + p.pvpXP || l.gold < 0 || bag.equipped > l.army * 3)
      throw new Error("Invalid XP, inventory or gold balance");
    return { ...l, attacks: l.spent, policy: bag.policy, best: Math.max(...p.warriors.map(w => w.level)),
      record: { ...l.record, xp30: l.record.xp30!, xp60: l.record.xp60! } };
  }));
  const rows = ranked.map(({opponents, ...rank}) => {
    const l = roster[rank.id]!;
    const { trainingIncome, trainingWins, coversRevival, trainingFalls, revivalQuotes } = l.progression!;
    return { ...rank, gold: l.gold, bought: l.bought, salary: l.economy.salaryGold,
      trainingIncome, trainingWins, coversRevival, trainingFalls, revivalQuotes,
      rewards: l.economy.battleGold, sessions: l.progression!.sessions, expired: l.lost, ...l.recovery };
  });
  return { ...world, startingGold: STARTING_GOLD, rows };
}
export type World = ReturnType<typeof run>;

if (import.meta.main) {
  const workers = 7;
  if (process.argv[2] === "--worker") {
    const market = readMarket(await Bun.file("docs/items-and-equipment.md").text());
    for (let i = Number(process.argv[3]); i < matrix.length; i += workers)
      console.log(JSON.stringify(run(matrix[i]!, market)));
  } else {
    const worlds = await Promise.all(Array.from({ length: workers }, async (_, i) => {
      const child = Bun.spawn([process.execPath, import.meta.path, "--worker", String(i)], { stdout: "pipe", stderr: "inherit" });
      const text = await new Response(child.stdout).text();
      if (await child.exited) throw new Error(`Worker ${i} failed`);
      return text.trim().split("\n").map(line => JSON.parse(line) as World);
    }));
    for (const world of worlds.flat()) console.log(JSON.stringify(world));
  }
}
