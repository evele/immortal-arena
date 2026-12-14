import { buildCombatModel, buildV2Model } from "../src/combat/models.ts";
import type { CombatModel } from "../src/combat/types.ts";

// Compare hit resolution with the same action limit for every variant.
const { actionLimitPolicy, ...intermediate } = buildV2Model();
export const hitModels = {
  linear: buildCombatModel("ACDFPIKMN"),
  proportional: buildCombatModel("ACEFPIKMN"),
  intermediate,
  weighted: {
    ...buildCombatModel("ACEFPIKMN"),
    agilityEvasionRate: 0.6,
    speedEvasionRate: 0.06,
  },
} satisfies Record<string, CombatModel>;

export function withV2Limit(model: CombatModel): CombatModel {
  return { ...model, actionLimitPolicy };
}
