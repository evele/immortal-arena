import { readMarket } from "./equipment.ts";
import { plans, season } from "./simulate-season.ts";
import type { Recovery } from "./season-recovery.ts";
import { championshipRanks, pvpRecord } from "../src/standings.ts";

const baseline: Recovery = { interval: 15, hpPerGold: 4, policy: "full" };
const settings: Recovery[] = [
  baseline, { ...baseline, hpPerGold: 2 }, { ...baseline, hpPerGold: 8 },
  { ...baseline, interval: 30 }, { ...baseline, interval: 60 },
  { ...baseline, policy: "mixed" }, { ...baseline, policy: "revive" },
  { ...baseline, policy: "wait" }, { ...baseline, policy: "control" },
];
const cases = settings.flatMap(rules =>
  (rules === baseline || rules.policy === "control" || rules.policy === "mixed" ? [true,false] : [true])
    .map(armed => ({ rules, armed })));

type Row = ReturnType<typeof season>[number];
function summarize(rows: Row[]) {
  const mean = (get: (l: Row) => number) =>
    +(rows.reduce((sum,l) => sum + get(l), 0) / rows.length).toFixed(2);
  const buyers = rows.filter(l => l.bought);
  return {
    lords: rows.length, level: mean(l => l.level), xp: mean(l => l.xp),
    bestWarrior: mean(l => Math.max(...l.progression!.warriors.map(w => w.level))),
    sessions: mean(l => l.progression!.sessions), trainingXP: mean(l => l.progression!.trainingXP),
    missedTraining: mean(l => l.recovery!.missedTraining),
    attacks: mean(l => l.spent), dead: mean(l => l.recovery!.dead), noTarget: mean(l => l.recovery!.noTarget),
    expired: mean(l => l.lost), bank: mean(l => l.bank), short: mean(l => l.recovery!.short),
    trainingGold: mean(l => l.recovery!.trainingGold), pvpGold: mean(l => l.recovery!.pvpGold),
    salary: mean(l => l.economy.salaryGold), rewards: mean(l => l.economy.battleGold),
    net: mean(l => l.economy.salaryGold + l.economy.battleGold - l.recovery!.trainingGold - l.recovery!.pvpGold),
    balance: mean(l => l.gold), unlocked: rows.filter(l => l.unlock).length,
    bought: buyers.length, day: buyers.length ? +(buyers.reduce((sum,l) => sum + l.bought, 0) / buyers.length).toFixed(2) : null,
  };
}

async function run(index: number) {
  const { rules, armed } = cases[index]!;
  const market = readMarket(await Bun.file("docs/items-and-equipment.md").text());
  const rows = season(0, 1001, 10, false, false, { focus: true, stat: "balanced" }, 50,
    { market, armed, rotation: 0, fillFirst: true, revised: true }, rules);
  const places = championshipRanks(rows.map(l => ({ xp: l.xp, battles: pvpRecord(l, l.record.defense) })));
  const standings = rows.map((l,i) => ({
    rank: places[i]!, id: l.id, plan: l.plan, policy: l.equipment!.policy,
    xp: l.xp, level: l.level, attacks: l.spent, wins: l.wins, draws: l.draws,
  })).sort((a,b) => a.rank - b.rank || a.id - b.id);
  const byPlan = Object.keys(plans).map(plan => {
    const group = standings.filter(l => l.plan === plan);
    return { plan, meanRank: group.reduce((s,l) => s + l.rank, 0) / group.length,
      top10: group.filter(l => l.rank <= 10).length,
      ...summarize(rows.filter(l => l.plan === plan)) };
  });
  return { ...rules, armed, ...summarize(rows), byPlan, top10: standings.filter(l => l.rank <= 10) };
}

if (process.argv[2] !== undefined) {
  console.log(JSON.stringify(await run(Number(process.argv[2]))));
} else {
  const results = [];
  for (let i = 0; i < cases.length; i += 4) {
    const batch = cases.slice(i, i + 4).map(async (_, offset) => {
      const child = Bun.spawn([process.execPath, import.meta.path, String(i + offset)], { stdout: "pipe", stderr: "inherit" });
      const output = await new Response(child.stdout).text();
      if (await child.exited) throw new Error(`Failed recovery case ${i + offset}`);
      return JSON.parse(output);
    });
    results.push(...await Promise.all(batch));
  }
  console.log(JSON.stringify(results, null, 2));
}
