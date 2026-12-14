import { expect, test } from "bun:test";
import { withBalanceV2 } from "../src/combat/balance.ts";
import { ORIGINAL_WARRIOR_CATALOG, V1_WARRIOR_CATALOG, WARRIOR_CATALOG } from "../src/combat/catalog.ts";

test("V2 changes only stats and leaves both reference catalogs intact", () => {
  const original = structuredClone(ORIGINAL_WARRIOR_CATALOG);
  const v1 = structuredClone(V1_WARRIOR_CATALOG);
  const v2 = V1_WARRIOR_CATALOG.map(withBalanceV2);
  expect(WARRIOR_CATALOG).toEqual(v2);
  expect(v2).not.toEqual(v1);
  for (const [index, unit] of v2.entries()) {
    const previous = v1[index]!;
    expect({ ...unit, stats: previous.stats }).toEqual(previous);
    expect(unit.stats).not.toBe(V1_WARRIOR_CATALOG[index]!.stats);
    expect(Object.keys(unit.stats).sort()).toEqual(Object.keys(previous.stats).sort());
    expect(Object.values(unit.stats).every(value => Number.isInteger(value) && value > 0)).toBe(true);
  }
  expect(V1_WARRIOR_CATALOG).toEqual(v1);
  expect(ORIGINAL_WARRIOR_CATALOG).toEqual(original);
});
