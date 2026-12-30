# Logarithmic lord progression with 400 players

The 10-to-20 curve kept the first level at 300 XP but raised the level 55 requirement from 540 to 962 equal-level victories (445,500 to 844,500 XP). The highest lord reached level 36. Keep this curve experimental if level 55 should be attainable within 90 days.

| Measure | Fixed 10 | Logarithmic |
|---|---:|---:|
| Mean lord level, day 30 | 8.36 | 6.40 |
| Mean lord level, day 60 | 18.45 | 12.39 |
| Mean lord level, day 90 | 30.62 | 18.51 |
| Mean champion level, day 30 | 12.94 | 10.94 |
| Mean champion level, day 60 | 31.94 | 22.87 |
| Mean champion level, day 90 | 50.83 | 33.27 |
| Maximum level | 55 | 36 |
| Entries reaching 30 out of 36,000 | 23,253 | 200 |
| Berserker purchases | 1 | 0 |
| Mean attacks completed by champions | 848.83 | 992.83 |
| Mean victories by champions | 690.69 | 844.50 |
| Champion rewards against lower levels | 73.33% | 87.44% |

Champions completed more attacks and won more often. Slower leveling also reduced the base reward per victory, which scales with attacker level. None of the 90 champions had enough attacks left at the end to reach level 55 even if all remaining attacks won at equal level.

Plans prioritizing attacks won 63 of 90 seasons, up from 9. The breakdown was attacks + salary (27), attacks (25), attacks + training (10) and attacks + slots (1). Balanced won 25, down from 64. Training + attacks won the other two.

| Arrivals | Fixed mean champion level | Logarithmic mean champion level | Logarithmic maximum |
|---|---:|---:|---:|
| All 400 on day one | 51.40 | 33.90 | 36 |
| 200 then 20 daily | 50.47 | 32.63 | 36 |
| 200 then 40 daily | 50.63 | 33.27 | 35 |

## Method

Compare the [fixed ten-win control](attack-budget-cap50-400.json) with the [logarithmic trial](attack-budget-logarithmic-400.json). Each uses 90 seasons of 400 lords. Repeat the same six seeds, three arrival schedules and five care rotations. The first schedule starts all 400 on day one. The others start 200 and add 20 or 40 daily. Each starting position keeps its race, plan, shopping policy, arrival day and care assignment.

For current level L, round the required number of equal-level wins to the nearest integer. The curve passes through 10 wins at level 1 and 20 at 50. It keeps growing beyond 50. Sum the per-level costs to obtain cumulative thresholds. Carry excess XP forward.

```text
wins(L) = round(10 + 10 × ln(L) / ln(50))
XP to advance from L = 30 × L × wins(L)
```

| Current level | Equal-level wins to advance | XP to advance | Wins to reach current level |
|---:|---:|---:|---:|
| 1 | 10 | 300 | 0 |
| 2 | 12 | 720 | 10 |
| 5 | 14 | 2,100 | 49 |
| 10 | 16 | 4,800 | 124 |
| 20 | 18 | 10,800 | 292 |
| 30 | 19 | 17,100 | 474 |
| 40 | 19 | 22,800 | 664 |
| 50 | 20 | 30,000 | 862 |
| 55 | 20 | 33,000 | 962 |

Keep PvP payouts, the 50% XP penalty cap, one attack per rival per day, random shopping, training and healing rules unchanged. Only lord XP thresholds vary. The historical control used ten wins per level. Day 30 and day 60 levels follow from cumulative XP on those calendar days.

```sh
bun run study:balance --competing --population=400 --logarithmic | bun scripts/report-attack-budget.ts > docs/attack-budget-logarithmic-400.json
```
