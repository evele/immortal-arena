import { expect, test } from "bun:test";
import { cost, observe, targeting } from "../scripts/rival-choice.ts";

const dwarf = [{ race: "Dwarf" as const }];

test("public levels guide the three profiles without memory", () => {
  for (const [profile, ideal] of [["lower", -1], ["neutral", 0], ["higher", 1]] as const) {
    expect(cost(profile, ideal, undefined, dwarf)).toBe(0);
    expect(cost(profile, ideal + 1, undefined, dwarf)).toBe(1);
  }
});

test("notes remember only the lineup that fought and remain private and stale", () => {
  const player = targeting("strategic");
  const other = targeting("strategic");
  const enemy = [{race: "Elf" as const, currentHp: 1}, {race: "Orc" as const, currentHp: 0}];
  player.notes[1] = observe("draw", enemy);
  enemy.shift();
  expect(player.notes[1].races).toEqual(["Elf"]);
  expect(other.notes[1]).toBeUndefined();
  expect(cost("strategic", 0, player.notes[1], dwarf)).toBeGreaterThan(cost("strategic", 0, undefined, dwarf));
  expect(cost("strategic", 0, observe("draw", [{race:"Orc"}]), dwarf)).toBeLessThan(0);
});

test("repeat favours a prior win while strategic also avoids a prior loss", () => {
  const loss = observe("defender_win", dwarf);
  expect(cost("repeat", 1, observe("attacker_win", dwarf), dwarf)).toBeLessThan(0);
  expect(cost("repeat", 0, loss, dwarf)).toBe(0);
  expect(cost("strategic", 0, loss, dwarf)).toBeGreaterThan(0);
});

test("shortlisting keeps ties and every rival that can improve on the best score", () => {
  for (const race of ["Elf","Orc","Dwarf"] as const) {
    const note = observe("attacker_win", [{race}]);
    for (let gap = -10; gap <= 15; gap++) {
      const exact = cost("strategic", gap, note, dwarf);
      expect(cost("strategic", gap, note, dwarf, exact)).toBe(exact);
      expect(cost("strategic", gap, note, dwarf, 0) <= 0).toBe(exact <= 0);
    }
  }
});
