# Approved catalog V2

Use `--balance-v2` to test the [new stats](../../src/combat/balance.ts) in race, mirror and mixed analyses. V2 is the default. Select `--balance-v1` to reproduce earlier comparisons. V2 updates 30 of 40 V1 classes. IDs, prices, unlocks and races stay fixed. Early Dwarves gain damage while later ones lose some offense and durability. Later Elves recover much of the Speed and Agility reduced in V1.

The preset uses ACEFPIKMN with evasion = 1.2 × Agility + 0.12 × Speed. Accuracy divided by Accuracy plus evasion gives the base hit probability. Defense K = 45, hatred, damage rolls and initiative are unchanged. The [scaled limit](scaled-limit.md) now applies to V2 by default. The tables below preserve the previous runs with the legacy limit. Equipment is excluded.

## Equal unlock groups

Each class faces four other races in both directions. A win earns one point and a draw earns half. Manual tuning used seeds 1–250. Validation used 2001–3000 for 160,000 duels. Each group contributes equally. Both columns below use the same [proportional hit model](hit-comparison.md).

| Race | V1 | V2 |
|---|---:|---:|
| Elf | 37.7% | 49.7% |
| Dwarf | 67.2% | 53.6% |
| Orc | 48.9% | 46.5% |
| Human | 51.6% | 50.6% |
| Goblin | 44.6% | 49.6% |

| Unlocks in column order | Elf | Dwarf | Orc | Human | Goblin |
|---|---:|---:|---:|---:|---:|
| 1/1/1/1/1 | 49.4% | 49.7% | 44.1% | 52.7% | 54.0% |
| 2/2/2/2/2 | 53.2% | 45.2% | 51.1% | 48.4% | 52.1% |
| 4/4/4/4/4 | 52.9% | 48.1% | 46.9% | 53.5% | 48.6% |
| 7/8/7/7/7 | 50.1% | 55.8% | 42.8% | 50.8% | 50.5% |
| 12/14/12/12/12 | 47.7% | 50.5% | 47.4% | 53.9% | 50.3% |
| 20/25/20/20/20 | 47.3% | 59.3% | 47.3% | 48.6% | 47.6% |
| 30/35/30/30/30 | 47.8% | 59.2% | 47.9% | 46.4% | 48.7% |
| 45/55/45/50/45 | 48.9% | 60.8% | 44.6% | 50.8% | 45.0% |

## Level progression

Each level from 1 to 55 has equal weight. Use the latest unlocked class per race, with seeds 2001–2250 for 275,000 duels per catalog. Prices do not affect selection.

| Race | V1 proportional | V2 proportional |
|---|---:|---:|
| Elf | 35.8% | 50.9% |
| Dwarf | 48.2% | 33.6% |
| Orc | 65.0% | 57.5% |
| Human | 50.9% | 51.1% |
| Goblin | 50.1% | 56.8% |

The Dwarf's later unlocks hurt more in V2. At lord level 50 the Dwarf Lord scored 0% and at 55 the Dwarf Berserker scored 62.6%. These intervals are accepted as part of asymmetric progression. This diagnostic assumes one warrior per side and ignores savings from cheaper classes.

## Mixed battles and mirrors

Use the [V1 mixed army setup](catalog-balance-v1.md#action-limit-validation) with the same seeds. Mean actions and hit rates cover full battles. Draws at 300 count unresolved battles after action 300, preserving wins on that action.

| Size | Level | Battles | Hit rate | Mean actions | Draws at 300 |
|---|---:|---:|---:|---:|---:|
| 3v3 | 45 | 4,800 | 46.9% | 95 | 0% |
| 3v3 | 50 | 7,200 | 46.8% | 102 | 0% |
| 3v3 | 55 | 8,400 | 47.1% | 114 | 0% |
| 7v7 | 45 | 2,100 | 46.4% | 226 | 0.76% |
| 7v7 | 50 | 2,700 | 46.1% | 243 | 2.96% |
| 7v7 | 55 | 3,000 | 46.9% | 271 | 18.60% |

Mirror tests cover 40 classes with 500 seeds each. Final classes facing an identical opponent produced these results.

| Class | Hit rate | Mean actions |
|---|---:|---:|
| Elf Lord | 25.2% | 53.4 |
| Goblin Lord | 33.1% | 41.9 |
| Orc Warlord | 41.3% | 16.5 |
| Human Assassin | 50.3% | 47.1 |
| Dwarf Berserker | 54.6% | 58.4 |

## Reproduction

```sh
bun run analyze:races -- --balance-v2 --legacy-limit --mode group --seeds 1000 --start 2001 --summary-only --cohort-summary
bun run analyze:races -- --balance-v2 --legacy-limit --mode progression --seeds 250 --start 2001 --summary-only --cohort-summary
bun run analyze:mirrors -- --balance-v2 --legacy-limit
bun run analyze:mixed -- --balance-v2 --legacy-limit
bun run analyze:mixed -- --balance-v2 --legacy-limit --seven
```

For the V1 proportional comparison replace `--balance-v2` in the first two commands with `--model ACEFPIKMN --agility-evasion-rate 1.2 --speed-evasion-rate 0.12`.
