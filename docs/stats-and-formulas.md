# Approved combat rules · 2026-12-14

V2 is the baseline for the first playable off-chain slice. Use [WARRIOR_CATALOG](../src/combat/catalog.ts) and [buildV2Model()](../src/combat/models.ts) together. The code ACEFPIKMN identifies the model axes. The V2 preset also sets the evasion weights and action limit.

## Resolution order

1. Every living warrior adds Speed to initiative per tick. At 300, act at most once per tick and subtract 300. Resolve ties by descending initiative, then Speed, then a seeded random tie break.
2. Prioritize living enemies of the hated race, falling back to all living enemies. After a miss or zero damage, skip that warrior’s previous target for one action if another candidate exists in this pool. Choose uniformly among the remaining candidates. The hatred cycle is Orc → Human → Goblin → Elf → Dwarf → Orc.
3. Evasion equals 1.2 × Agility + 0.12 × Speed. Hit chance in percent equals 100 × Accuracy / (Accuracy + evasion), with a fallback of 50 when both are zero. Add 25 percentage points against the hated race, then clamp to 10–90%.
4. On a hit, roll an integer from max(1, floor(0.8 × Damage)) to max(lower bound, ceil(1.2 × Damage)), inclusive. Against the hated race multiply by 1.25 and round up.
5. Apply floor(adjusted damage × 45 / (Defense + 45)). Zero damage is possible. Armor chip is disabled. Warriors at zero HP leave combat without permanent death.
6. Elimination takes priority over a draw. Count actions including misses and zero-damage hits. The [scaled limit](combats/scaled-limit.md) uses initial living counts, including wounded warriors. It scales through mean lord level 70 and never exceeds 350 actions.

Seeded randomness is for off-chain MVP replay. Verification remains open for any later on-chain effects.

## Validation and scope

The [V2 catalog study](combats/catalog-balance-v2.md) isolates the stat changes. The [final validation](combats/scaled-limit.md) includes the approved limit. Across equivalent unlock groups, points per race range from 46.8% to 55.0% rounded. The sample of 200,200 mixed battles includes 124,800 trios, 36,700 teams of five per side and 38,700 teams of seven per side. At level 50, 7v7 averages 242 actions with 7.78% draws.

Delayed Dwarf unlocks are intentional. Seven warriors at level 50 is a calibration example. Roster limits, XP, progression and the economy remain [open](next-definitions.md). Equipment will be evaluated later using unequipped V2 as the control.

## Reproduction

Run from the repository root. Omit model overrides for the approved single-battle and scenario defaults.

```sh
bun test tests
bun run simulate:one -- --scenario starter-human-vs-orc --seed 1
bun run analyze:races -- --mode group --seeds 1000 --start 2001 --summary-only --cohort-summary
bun run analyze:mirrors
bun run analyze:mixed
bun run analyze:mixed -- --five
bun run analyze:mixed -- --seven
```
