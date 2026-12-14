# Catalog balance v1

The historical V1 [stat adjustments](../../src/combat/balance.ts) affect 27 of 40 classes. Prices, unlocks, races and the original catalog remain unchanged. Of 77 individual changes, 75 stay within 10%. Two starter changes use one integer step beyond that range. Dwarf Slave Speed rises from 2 to 3 and Wretched Orc Damage falls from 8 to 7.

## Validation

Both catalogs use [the same combat settings](diminishing-defense-simulation.md) and seeds. The manual tuning pass used seeds 1–200. Validation starts at 2001. Each race faces the other four in both directions, one warrior per side. A win scores one point and a draw half a point. Each group has equal weight in the primary score. The progression check weights each lord level equally and uses the latest unlocked class regardless of affordability.

| Race | Original groups | V1 groups | Original levels 1–55 | V1 levels 1–55 |
|---|---:|---:|---:|---:|
| Elf | 61.4% | 52.7% | 71.4% | 55.6% |
| Dwarf | 48.9% | 53.9% | 30.1% | 37.3% |
| Orc | 39.9% | 46.5% | 38.4% | 55.7% |
| Human | 56.1% | 49.7% | 60.1% | 48.2% |
| Goblin | 43.8% | 47.2% | 50.0% | 53.1% |

## V1 by equivalent unlock group

| Unlocks in column order | Elf | Dwarf | Orc | Human | Goblin |
|---|---:|---:|---:|---:|---:|
| 1/1/1/1/1 | 44.2% | 40.9% | 56.7% | 54.0% | 54.2% |
| 2/2/2/2/2 | 56.0% | 43.8% | 55.5% | 42.0% | 52.7% |
| 4/4/4/4/4 | 54.5% | 50.1% | 50.8% | 52.2% | 42.4% |
| 7/8/7/7/7 | 48.3% | 61.5% | 43.2% | 46.4% | 50.6% |
| 12/14/12/12/12 | 64.3% | 56.2% | 44.2% | 40.8% | 44.4% |
| 20/25/20/20/20 | 53.4% | 62.5% | 38.9% | 47.5% | 47.7% |
| 30/35/30/30/30 | 48.6% | 69.3% | 47.2% | 41.4% | 43.5% |
| 45/55/45/50/45 | 52.2% | 47.0% | 35.7% | 73.4% | 41.7% |

All five group averages meet the 45–55% target. Late Human dominance and delayed Dwarf unlocks remain concerns. At levels 20–24 Dwarf Defender scores 0% in the sample. At 25 Rune Dwarf scores 61.4% in the progression run. Check mixed armies with comparable budgets before changing unlocks. Duels omit equipment, training and roster composition.

## Reproduction

Run each command again with `--original` in place of `--balance-v1` for the original catalog. Each catalog uses 160,000 group duels and 275,000 progression duels.

```sh
bun run analyze:races -- --model ACDFPIKMN --mode group --seeds 1000 --start 2001 --summary-only --cohort-summary --balance-v1
bun run analyze:races -- --model ACDFPIKMN --mode progression --seeds 250 --start 2001 --summary-only --cohort-summary --balance-v1
```

## Historical mixed armies with the level-only limit

Run `bun run analyze:mixed -- --balance-v1` for model ACDFPIKMN at each unlock level. Both sides share two warriors. The third slot changes race, with three distinct races per army and the latest class available for each. Keep pairs where the more expensive trio costs at most 105% of the cheaper one. Each pair plays seeds 4001–4200 in both directions.

Race columns show points earned by the team when that race occupies the changed slot. A dash means no eligible swap at that price. These are conditional scores with different opponent pools. Draws count for half a point, so high draw rates can hide differences.

| Lord level | Pairs | Battles | Draws (%) | Elf | Dwarf | Orc | Human | Goblin |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 30 | 12000 | 0.0 | 39.9 | 46.1 | 54.3 | 52.2 | 57.5 |
| 2 | 30 | 12000 | 0.0 | 49.8 | 44.0 | 55.3 | 45.8 | 55.1 |
| 4 | 30 | 12000 | 0.0 | 55.5 | 48.1 | 49.3 | 55.4 | 41.6 |
| 7 | 18 | 7200 | 0.0 | 43.2 | — | 50.8 | 49.9 | 56.1 |
| 8 | 30 | 12000 | 0.0 | 43.4 | 53.4 | 46.2 | 53.6 | 53.4 |
| 12 | 18 | 7200 | 4.8 | 54.2 | — | 56.5 | 48.8 | 40.4 |
| 14 | 30 | 12000 | 5.5 | 59.0 | 51.4 | 48.6 | 51.6 | 39.4 |
| 20 | 18 | 7200 | 33.9 | 49.6 | — | 56.1 | 50.0 | 44.3 |
| 25 | 18 | 7200 | 31.3 | 59.8 | — | 42.6 | 49.8 | 47.8 |
| 30 | 18 | 7200 | 41.0 | 49.1 | — | 54.9 | 47.2 | 48.8 |
| 35 | 21 | 8400 | 46.5 | 55.1 | 65.9 | 47.9 | 49.2 | 44.4 |
| 45 | 12 | 4800 | 39.5 | 38.2 | 58.8 | 58.5 | 41.2 | 53.3 |
| 50 | 18 | 7200 | 59.1 | 48.0 | — | 48.5 | 57.8 | 45.7 |
| 55 | 21 | 8400 | 67.9 | 49.5 | 53.4 | 44.9 | 57.0 | 45.1 |

## Action limit validation

The [new limit](defeat-and-draw-hard-stop.md) preserves the duel results. Run `bun run analyze:mixed -- --balance-v1` for the same trios or `bun run analyze:mixed -- --balance-v1 --seven` for seven per side. The latter uses seeds 4001–4050 in both directions and the same 5% budget tolerance. Six shared slots contain all five races plus a duplicate from outside the swapped pair. Each army adds its own seventh warrior. All use the latest unlocked classes without equipment.

With hard stop K, a battle that runs past the old limit would previously have drawn. A win exactly on the old limit remains a win. The inferred 3v3 totals match the historical run. These samples do not rule out stalemates.

| Size | Level | Battles | Previous draws | New draws | Mean actions | Limit |
|---|---:|---:|---:|---:|---:|---:|
| 3v3 | 1 | 12000 | 0 | 0 | 41 | 300 |
| 3v3 | 2 | 12000 | 0 | 0 | 41 | 312 |
| 3v3 | 4 | 12000 | 0 | 0 | 47 | 336 |
| 3v3 | 7 | 7200 | 0 | 0 | 44 | 372 |
| 3v3 | 8 | 12000 | 0 | 0 | 50 | 384 |
| 3v3 | 12 | 7200 | 348 | 0 | 85 | 432 |
| 3v3 | 14 | 12000 | 664 | 0 | 94 | 456 |
| 3v3 | 20 | 7200 | 2442 | 0 | 156 | 528 |
| 3v3 | 25 | 7200 | 2252 | 0 | 173 | 588 |
| 3v3 | 30 | 7200 | 2954 | 0 | 207 | 648 |
| 3v3 | 35 | 8400 | 3904 | 0 | 236 | 708 |
| 3v3 | 45 | 4800 | 1898 | 0 | 260 | 828 |
| 3v3 | 50 | 7200 | 4254 | 0 | 324 | 888 |
| 3v3 | 55 | 8400 | 5702 | 0 | 362 | 948 |
| 7v7 | 45 | 2100 | 2100 | 0 | 621 | 1932 |
| 7v7 | 50 | 2700 | 2700 | 0 | 784 | 2072 |
| 7v7 | 55 | 3000 | 3000 | 0 | 894 | 2212 |

## Experiment with a 300-action ceiling

Run `bun run analyze:mixed -- --balance-v1 --cap-300` and `bun run analyze:mixed -- --balance-v1 --seven --cap-300`. Both modes sample every unlock level with the mixed armies described above. Seven per side at early levels is a stress test. No slot progression is assumed.

Model K checks elimination before the hard stop. A win on action 300 stands. Any battle needing another action would draw at 300. This comparison uses the complete action counts and leaves the engine unchanged. Means include draws and are rounded. Defeat and outcome messages add lines beyond the action count.

| Level | 3v3 draws / battles | Draw % | Mean actions | 7v7 draws / battles | Draw % | Mean actions |
|---|---:|---:|---:|---:|---:|---:|
| 1 | 0 / 12000 | 0.00 | 41 | 0 / 3000 | 0.00 | 101 |
| 2 | 0 / 12000 | 0.00 | 41 | 0 / 3000 | 0.00 | 99 |
| 4 | 0 / 12000 | 0.00 | 47 | 0 / 3000 | 0.00 | 114 |
| 7 | 0 / 7200 | 0.00 | 44 | 0 / 1800 | 0.00 | 108 |
| 8 | 0 / 12000 | 0.00 | 50 | 0 / 3000 | 0.00 | 122 |
| 12 | 0 / 7200 | 0.00 | 85 | 52 / 2100 | 2.48 | 202 |
| 14 | 2 / 12000 | 0.02 | 94 | 194 / 3000 | 6.47 | 225 |
| 20 | 82 / 7200 | 1.14 | 155 | 2344 / 3000 | 78.13 | 292 |
| 25 | 152 / 7200 | 2.11 | 172 | 2826 / 3000 | 94.20 | 299 |
| 30 | 722 / 7200 | 10.03 | 203 | 2972 / 3000 | 99.07 | 300 |
| 35 | 1422 / 8400 | 16.93 | 229 | 2998 / 3000 | 99.93 | 300 |
| 45 | 1320 / 4800 | 27.50 | 248 | 2100 / 2100 | 100.00 | 300 |
| 50 | 4126 / 7200 | 57.31 | 276 | 2700 / 2700 | 100.00 | 300 |
| 55 | 6276 / 8400 | 74.71 | 289 | 3000 / 3000 | 100.00 | 300 |

A separate level 50 sample used the proportional limit, seeds 4001–4100 and a fixed shared roster of Elf, Dwarf, Orc, Human, Goblin and Goblin in that order. The attacker added Elf and the defender added Orc. Across 100 battles, 67,788 of 79,747 actions missed. The full logs contained 80,831 lines. This single matchup suggests testing collapsible miss sequences while preserving individual actions for inspection.
