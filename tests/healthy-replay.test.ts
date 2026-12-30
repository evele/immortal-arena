import { expect, test } from "bun:test";
import { healthyReplay } from "../scripts/healthy-replay.ts";
import { createWarriorFromTemplate, getStarterTemplate } from "../src/combat/catalog.ts";

test("a full-health replay restores fallen warriors without changing either side", () => {
  const side = (id: string, hp: number) => {
    const warrior = createWarriorFromTemplate(getStarterTemplate("Elf"), id, id);
    warrior.currentHp = hp;
    warrior.stats.defense = 100000;
    return { lordId: id, lordName: id, level: 50, warriors: [warrior] };
  };
  const a = side("a", 0), b = side("b", 1);
  const replay = healthyReplay();
  replay.record(a,b,10);
  expect(a.warriors[0]!.currentHp).toBe(0);
  expect(b.warriors[0]!.currentHp).toBe(1);
  expect(replay.counts.all).toEqual({fights:1,draws:1});
  expect(replay.counts.same).toEqual(replay.counts.all);
  expect(replay.counts["50"]).toEqual(replay.counts.all);
  b.level++;
  replay.record(b,a,10);
  expect(replay.counts.different).toEqual({fights:1,draws:1});
  expect(replay.counts["51+"]).toEqual(replay.counts.different);
});
