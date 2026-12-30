import { useTrainingEquipment } from "./warrior-progression.ts";
import { readMarket } from "./equipment.ts";
import { season } from "./simulate-season.ts";

const market = readMarket(await Bun.file("docs/items-and-equipment.md").text());
const seed = Number(process.argv[2] ?? 1001);
const batch = Number(process.argv[3] ?? 0);
if (!Number.isSafeInteger(seed) || seed < 1 || (batch !== 0 && batch !== 5 && batch !== 10)) {
  throw new Error("Expected a positive seed and an arrival batch of 0, 5 or 10");
}
const fillFirst = !process.argv.includes("--reserve-first");
const revised = !process.argv.includes("--legacy");
const permute = process.argv.includes("--permutations");
if (permute && (seed < 1001 || seed > 1006)) throw new Error("Permutation seeds range from 1001 to 1006");
const expanded = permute || process.argv.includes("--expanded");
const armed = useTrainingEquipment(process.argv);
for (let rotation = 0; rotation < 3; rotation++) {
  const results = season(batch, seed, 10, false, false, { focus: true, stat: "balanced" }, 50, { market, armed, rotation, fillFirst, revised, expanded, permute });
  const rows = results.map(l => {
    const p = l.progression!;
    const bag = l.equipment!;
    const retained = p.warriors.reduce((n,w) => n + w.pvpXP + w.trainingXP, 0);
    if (retained + bag.lostXP !== p.trainingXP + p.pvpXP || l.gold < 0 || bag.equipped > l.army * 3) {
      throw new Error("Invalid XP, inventory or gold balance");
    }
    return { order: l.order, ...(expanded ? { race: l.race } : {}), xp: l.xp, record: l.record, policy: bag.policy, plan: l.plan, id: l.id, start: l.start, level: l.level, army: l.army,
      bought: !!l.bought, attacks: l.spent, wins: l.wins, draws: l.draws, cash: l.gold, paid: bag.spent, sold: bag.sold, proceeds: bag.proceeds,
      equipped: bag.equipped, idle: bag.idle, changes: bag.replacements, lost: bag.lostXP, retained,
      training: p.trainingXP, pvp: p.pvpXP, best: Math.max(...p.warriors.map(w => w.level)) };
  });
  console.log(JSON.stringify({ seed, batch, rotation, armed, fillFirst, revised, ...(expanded ? { expanded } : {}), ...(permute ? { permute } : {}), rows }));
}
