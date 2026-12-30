# V2 action limits

The action budget doubles at mean lord level 55 and continues at the same slope through 70. The level cap applies only to this calculation. Both sides share the 350-action ceiling. Calculate once before combat. Wounded warriors count if HP is positive. A kill on the last allowed action takes priority over a draw.

```text
level = clamp((attackerLevel + defenderLevel) / 2, 1, 70)
size = max(1, startingLivingWarriorsAcrossBothSides / 2)
limit = min(350, round((30 + 20 * (size - 1)) * (1 + (level - 1) / 54)))
```

At mean level 70, 7v7 allows 342 actions and 8v8 allows 350. Initiative still requires 300 points per action.

## Historical calibration under the previous 55/300 rule

At level 1, 7v7 budgets of 120, 150 and 180 produced 48.4%, 5.3% and 0.3% draws respectively. The middle budget gives room for growth. The cap applies to actions, so defeat and outcome messages can add lines.

### Mixed armies

Each cell gives the limit and observed draw rate. The [V2 setup](catalog-balance-v2.md) uses the same seeds, unlocks, and 5% price tolerance as earlier runs. For 5v5 the shared four are the three other races plus one repeated race, rotating the duplicate. As in 7v7 use 50 seeds per direction. Early large armies are stress tests.

| Lord level | 3v3 | 5v5 | 7v7 |
|---|---:|---:|---:|
| 1 | 70 / 4.88% | 110 / 8.13% | 150 / 5.27% |
| 2 | 71 / 5.42% | 112 / 7.67% | 153 / 7.20% |
| 4 | 74 / 6.15% | 116 / 9.80% | 158 / 10.13% |
| 7 | 78 / 0.42% | 122 / 0.56% | 167 / 0.00% |
| 8 | 79 / 1.88% | 124 / 2.93% | 169 / 2.93% |
| 12 | 84 / 6.17% | 132 / 10.56% | 181 / 8.48% |
| 14 | 87 / 11.77% | 136 / 17.60% | 186 / 19.13% |
| 20 | 95 / 7.28% | 149 / 13.44% | 203 / 10.07% |
| 25 | 101 / 13.69% | 159 / 22.93% | 217 / 23.07% |
| 30 | 108 / 3.44% | 169 / 4.93% | 231 / 3.20% |
| 35 | 114 / 9.33% | 179 / 12.53% | 244 / 12.67% |
| 45 | 127 / 4.00% | 200 / 8.88% | 272 / 6.10% |
| 50 | 134 / 5.17% | 210 / 9.26% | 286 / 7.78% |
| 55 | 140 / 13.31% | 220 / 21.13% | 300 / 18.60% |

Draw rates vary by unlock. At level 50 the 7v7 mean is 242 actions. At level 55 the hard ceiling still leaves 18.6% draws. Prices and Dwarf unlock timing remain unchanged.

The 160,000 cross-race group duels scored Dwarf 55.0%, Human 50.6%, Elf 49.5%, Goblin 48.1%, Orc 46.8% (rounded, half a point per draw). Across 20,000 mirror duels, 2,261 ended in a draw. Slow mirrors can draw much more frequently, including 196 of 500 Elf Lord duels.

### Analysis commands for the current rules

```sh
bun run analyze:mixed -- --balance-v2
bun run analyze:mixed -- --balance-v2 --five
bun run analyze:mixed -- --balance-v2 --seven
bun run analyze:mirrors -- --balance-v2
bun run analyze:races -- --balance-v2 --mode group --seeds 1000 --start 2001 --summary-only --cohort-summary
```

Use `--legacy-limit` for the previous V2 budget. Use `--five` for 5v5. Mixed analysis with `--cap-300` uses the earlier fixed ceiling for comparison.
