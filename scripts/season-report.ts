// Read the JSON lines emitted by simulate-season.ts, including concatenated runs.
import type { season } from "./simulate-season.ts";

type Result = ReturnType<typeof season>[number];
type World = {batch: number; seed: number; wins: Parameters<typeof season>[2]; slotsFirst: boolean; catchUp: boolean; results: Result[]};
const input = await Bun.stdin.text();
const worlds: World[] = input.trim().split("\n").map(line => JSON.parse(line));

function report(label: string, rows: Result[]) {
  const total = (key: "spent" | "draws" | "uphill" | "lost") => rows.reduce((n,l) => n+l[key], 0);
  const mean = (key: "level" | "level30" | "army" | "gold" | "spent" | "lost") =>
    +(rows.reduce((n,l) => n+l[key], 0) / rows.length).toFixed(2);
  const buyers = rows.filter(l => l.bought);
  return {
    label, n: rows.length, level30: mean("level30"), level90: mean("level"), army: mean("army"),
    attacks: mean("spent"), total: total("spent"), draws: total("draws"), above10: total("uphill"),
    expired: total("lost"), gold: mean("gold"), unlocked: rows.filter(l => l.unlock).length,
    bought: buyers.length, boughtPct: +(buyers.length * 100 / rows.length).toFixed(1),
    daysLeft: buyers.length ? +(buyers.reduce((n,l) => n + 90 - l.bought, 0) / buyers.length).toFixed(1) : null,
    stuck: rows.filter(l => l.level === 1).length,
  };
}

const variants = new Map<string, World[]>();
for (const world of worlds) {
  const key = JSON.stringify([world.wins, world.slotsFirst, world.catchUp ?? false]);
  if (!variants.has(key)) variants.set(key, []);
  variants.get(key)!.push(world);
}
for (const group of variants.values()) {
  const { wins, slotsFirst, catchUp = false } = group[0]!;
  const all = group.flatMap(w => w.results);
  const rows = [report("all", all)];
  for (const plan of new Set(all.map(l => l.plan))) rows.push(report(plan, all.filter(l => l.plan === plan)));
  for (const batch of new Set(group.map(w => w.batch))) {
    const schedule = group.filter(w => w.batch === batch).flatMap(w => w.results);
    const last = Math.max(...schedule.map(l => l.start));
    for (const day of new Set([1, last])) {
      rows.push(report("batch-" + batch + "-day-" + day, schedule.filter(l => l.start === day)));
    }
  }
  console.log(JSON.stringify({ wins, slotsFirst, catchUp, worlds: group.length, rows }));
}
