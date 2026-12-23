import type { DamageType, Race, StatLine } from "../src/combat/types.ts";
import type { Warrior } from "./warrior-progression.ts";

export const policies = ["recruits", "mixed", "veterans"] as const;
export type Policy = typeof policies[number];
const slots = ["Weapon", "Armour", "Enchanted Item"] as const;
const races: Race[] = ["Human", "Orc", "Elf", "Dwarf", "Goblin"];
type Item = {
  name: string; slot: typeof slots[number]; min: number; cost: number;
  damageType: DamageType | undefined; eligible: Race[]; stats: StatLine; score: number; subclass: string; special: string;
};
export type Market = ReturnType<typeof readMarket>;

export function readMarket(document: string) {
  const section = document.split("## Source Item Catalog")[1]?.split("## Special Non-Market")[0];
  if (!section) throw new Error("Missing market table");
  const items: Item[] = [];
  for (const line of section.split("\n")) {
    if (!line.startsWith("| ") || line.startsWith("| Name ")) continue;
    const cols = line.split("|").slice(1,-1).map(s => s.trim());
    const [name, level, category, subclass, price, dmg, def, acc, agi, spd, special, list] = cols;
    const slot = slots.find(s => s === category);
    if (!name || !slot || !subclass || !list || !special || cols.length !== 12) throw new Error(line);
    const eligible = races.filter(r => list.split(", ").includes(r));
    if (!eligible.length && list === "Undead") continue;
    const min = Number(level), cost = Number(price);
    const stats = { hp: 0, damage: Number(dmg), defense: Number(def), accuracy: Number(acc), agility: Number(agi), speed: Number(spd) };
    const values = Object.values(stats);
    if (!eligible.length || min < 1 || cost < 1 || ![min,cost,...values].every(Number.isSafeInteger)) throw new Error(line);
    const damageType = (["BASHING","SLASHING","PIERCING"] as const).find(type => special.includes(type));
    if (slot !== "Enchanted Item" && !damageType) throw new Error(line);
    items.push({ damageType, name, slot, subclass, special, eligible, min, cost, stats, score: values.reduce((a,b) => a+b,0) });
  }
  if (items.length !== 87 || new Set(items.map(i => i.name)).size !== items.length) throw new Error("Unexpected market catalog");
  items.sort((a,b) => b.score - a.score || a.cost - b.cost);
  return { items, byRace: new Map(races.map(r => [r, slots.map(slot =>
    items.filter(item => item.slot === slot && item.eligible.includes(r)))])) };
}

export function inventory(policy: Policy) {
  return { policy, copies: new Map<Item,number>(), spent: 0, sold: 0, proceeds: 0, equipped: 0, idle: 0, replacements: 0, lostXP: 0 };
}
export type Inventory = ReturnType<typeof inventory>;

export function veteran(units: Warrior[], policy: Policy) {
  const best = units.reduce((a,b) => a.xp >= b.xp ? a : b);
  const threshold = policy === "veterans" ? 5 : policy === "mixed" ? 16 : Infinity;
  return best.level >= threshold ? best : undefined;
}

export function resalePrice(cost: number) {
  return Math.floor(cost * 65 / 100);
}

// Rebuild assignments from the lord's inventory. One copy fills one slot at a time.
export function outfit(market: Market, bag: Inventory, units: Warrior[], budget: number, trade = true) {
  const remaining = new Map(bag.copies);
  let spent = 0, refund = 0;
  bag.equipped = 0;
  for (const unit of [...units].sort((a,b) => b.xp - a.xp)) {
    const bonus = { hp: 0, damage: 0, defense: 0, accuracy: 0, agility: 0, speed: 0 };
    unit.matchup = {};
    for (const choices of market.byRace.get(unit.template.race)!) {
      const owned = trade && choices.find(i => i.min <= unit.level && (remaining.get(i) ?? 0) > 0);
      const item = choices.find(i => i.min <= unit.level && ((remaining.get(i) ?? 0) > 0 ||
        (i.cost <= budget - spent && (!owned || i.score >= 1.2 * owned.score))));
      if (!item) continue;
      const count = remaining.get(item) ?? 0;
      if (count) remaining.set(item, count - 1);
      else {
        bag.copies.set(item, (bag.copies.get(item) ?? 0) + 1);
        spent += item.cost;
      }
      if (item.slot === "Weapon") unit.matchup.weapon = item.damageType!;
      if (item.slot === "Armour") unit.matchup.armour = { weakTo: item.damageType!, defense: item.stats.defense };
      bag.equipped++;
      for (const key of Object.keys(bonus) as (keyof StatLine)[]) bonus[key] += item.stats[key];
    }
    unit.equipment = bonus;
  }
  bag.idle = 0;
  for (const [item, unused] of remaining) {
    if (!unused) continue;
    // Keep items locked by personal level for future use. Sell surplus only after reassignment.
    if (!trade || !units.some(u => item.eligible.includes(u.template.race) && u.level >= item.min)) {
      bag.idle += unused;
      continue;
    }
    const retained = bag.copies.get(item)! - unused;
    if (retained) bag.copies.set(item, retained);
    else bag.copies.delete(item);
    bag.sold += unused;
    refund += unused * resalePrice(item.cost);
  }
  bag.spent += spent;
  bag.proceeds += refund;
  return spent - refund;
}
