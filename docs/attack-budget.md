# Attack availability and the level 55 unlock

## 400 lords with the 50% penalty cap

[400-lord results](attack-budget-cap50-400.json) and [200-lord control](attack-budget-cap50-200.json). Both sizes used 90 seasons, with 30 per schedule, the same six seeds and five rotations. Each lord could attack a particular rival once per day. Each of the five care policies had 80 lords per 400-player season. For each paired season the first 200 IDs retained their arrival day, plan, race, shopping policy and healing strategy. Random draws during play can diverge.

| Day one | Arrivals from day two | Full on day | Mean champion level | Maximum level | Entries at level 50+ | Berserker purchases |
|---:|---:|---:|---:|---:|---:|---:|
| 400 | 0 | 1 | 51.40 | 55 | 76 | 1 |
| 200 | 20 | 11 | 50.47 | 54 | 51 | 0 |
| 200 | 40 | 6 | 50.63 | 53 | 49 | 0 |

Each schedule covers 12,000 entries. The only lord to reach 55 bought the Berserker on day 90. Both population sizes had one purchase in 90 seasons. This is too few to establish a difference in purchase probability between arrival schedules.

| Champion measure | 200 lords | 400 lords |
|---|---:|---:|
| Mean level | 49.51 | 50.83 |
| Mean XP | 368,135 | 386,899 |
| Attacks issued | 990.61 | 1,005.66 |
| Attacks used | 830.56 | 848.83 |
| Used share | 83.84% | 84.41% |
| Expired attacks | 102.00 | 102.08 |
| Final balance | 58.06 | 54.74 |
| Visits without a target | 64.43 | 57.47 |
| Wins and draws against lower levels | 79.32% | 73.33% |

Champion XP rose in 60 of 90 matched seasons. Across the population, the share reaching at least 50 rose from 75/18,000 (0.42%) to 176/36,000 (0.49%). Doubling the population improved champion progression while expired attacks remained nearly unchanged.

## 200 lords with the 50% penalty cap

[Current results](attack-budget-cap50-200.json) compared with the [75% control](attack-budget-200.json). Each run used the same 90 seasons and 18,000 initial lord entries. Only the XP multiplier for level gaps from −10 to −6 changed. PvP gold still follows awarded XP. The commands below use the [50% cap](economy-and-rewards.md#working-rule).

| Champion measure | 75% cap | 50% cap |
|---|---:|---:|
| Mean level | 48.28 | 49.51 |
| Maximum level | 52 | 55 |
| Mean XP | 349,409 | 368,135 |
| Mean PvP gold | 174,594 | 183,954 |
| Attacks issued | 968.57 | 990.61 |
| Attacks used | 891.29 | 830.56 |
| Used share | 92.02% | 83.84% |
| Expired attacks | 36.37 | 102.00 |
| Final balance | 40.91 | 58.06 |
| Visits with all in-range rivals already attacked | 39.10 | 60.67 |

The winning XP total rose in 82 of 90 paired seasons. The champion can change between runs. Across all entries, 75 reached at least level 50, up from 31. Mean level across the population stayed at 30.32 to two decimals. The sole level 55 lord reached 446,030 XP and bought the Berserker on day 90. That lord used the balanced plan and full care.

Of the 89 champions below level 55, 61 held enough attacks to reach it if every remaining attack won at equal level. Counting expired attacks brings that number to 78. Eligible opponents are a constraint. In 60.67 of the 64.43 visits per champion with no target, all in-range rivals had already been attacked that day. The one-attack-per-rival daily limit and the 50% penalty cap are confirmed.

## Historical comparison with a 75% maximum XP penalty

Doubling the population raised the maximum level from 49 to 52. No lord reached 55. Unused attacks contributed to the gap, especially for the highest scorer. The larger issue for most champions was the low XP paid when fighting down the level ladder.

| Champion measure | [100 lords](attack-budget-100.json) | [200 lords](attack-budget-200.json) |
|---|---:|---:|
| Mean level | 46.47 | 48.28 |
| Maximum level | 49 | 52 |
| Mean XP | 324,049 | 349,409 |
| Attacks issued | 934.67 | 968.57 |
| Attacks used | 855.62 | 891.29 |
| Used share | 91.54% | 92.02% |
| Expired attacks | 36.09 | 36.37 |
| Final balance | 42.96 | 40.91 |
| Wins | 710.40 | 747.01 |
| Wins and draws against lower levels | 79.86% | 79.67% |
| Extra same-level wins needed | 80.87 | 63.10 |
| Enough attacks left if every one wins at equal level | 3/90 | 22/90 |
| Enough including expired attacks under the same assumption | 38/90 | 42/90 |

Counts per champion are means unless otherwise indicated. Percentages use pooled totals. The attack budget check compares each champion with their own XP shortfall. The 100-lord rerun reproduced every previously reported field across 9,000 entries.

| Care strategy | Titles with 100 | Titles with 200 | Top 10% finishes with 200, out of 3,600 |
|---|---:|---:|---:|
| Full | 50 | 52 | 618 |
| Mixed | 2 | 6 | 120 |
| Revive | 5 | 2 | 66 |
| Saver | 24 | 21 | 594 |
| Wait | 9 | 9 | 402 |

## Where the attacks went

In the 200-lord worlds, champions ran out of targets on 43.02 visits per season. On 39.10 of those visits they had already attacked every rival in range that day. On the remaining 3.92 visits every unused rival in range had no survivors. No champion exhausted the pool solely because all other lords were out of range. A separate 37.24 visits ended with no surviving attackers after attempted care.

The highest scorer used 919 of 997 attacks, won 820, lost 19 attacks to the cap and finished with 59 in reserve. They ended at 412,505 XP, 32,995 short. With 21 more wins at equal levels they could have reached level 55. They had already exhausted all rivals in range on 63 visits. A reserve is valuable only when a suitable opponent is available.

Across all 200-lord worlds, the four paying strategies used over 99% of their issued attacks. Lords relying entirely on free recovery used 80.77%. Champions are an unusual subset because they reach the sparse upper end of the level distribution.

## Reward differences

In the 200-lord trial the average champion earned 349,409 XP. Wins and draws against lower-level opponents reduced rewards by 285,462 XP on average, while higher-level opponents added 4,581. Valuing the same results at equal levels gives 630,290 XP on average. Under this accounting 89 of 90 champions exceed or meet the target. This is a diagnostic, not a forecast for a new reward rule.


## Method

Repeat the [competing care trial](competing-care.md) with 100 and 200 lords. Each size uses 90 seasons of 90 days, the same six seeds, three arrival schedules and five care rotations. Keep 2 HP per gold, 15-minute free recovery, up to three visits, 20% training gold, random recruitment and the same 17 plans. Each care policy has 20 or 40 lords per season.

Double each arrival cohort to keep the same days of play. Start all on day one, or start half and add 5% or 10% of the population daily. The first 100 IDs retain their starting configuration and care assignment. The second 100 share the same PvP pool and have separate shopping streams. The larger population changes the sequence of random draws, including login times. Compare distributions across sizes. The 90 seasons per size reuse six seeds.

The simulator selects the nearest living rival within −10 to +15 lord levels, excluding any rival already attacked that day. It checks targets before checking the attacker's survivors. A failed search can stop a visit, and later visits can retry. Counts of interrupted visits cannot be added to counts of expired attacks. Each season must satisfy:

```text
issued attacks = completed attacks + expired attacks + final balance
```

XP to reach level 55 is 445,500. A same-level win pays 30 times the current lord level, a draw pays half, and a loss pays zero. Starting from level 1 takes 540 same-level wins. The report compares actual rewards with the same outcomes at equal levels. It holds the observed attacker level fixed for each fight. Changing the reward rule would also change later levels, opponents and spending.

For each lord below 55, count the additional same-level wins needed from their final level and XP. Increase the reward after each level-up and carry over XP. Compare that count with the final balance, then with the balance plus expired attacks. This optimistic exercise assumes unlimited eligible same-level opponents, no losses or draws and no new daily credits. It does not replay the season.

## Reproduction

```sh
bun run study:balance --curve=fixed --competing | bun scripts/report-attack-budget.ts > docs/attack-budget-cap50-100.json
bun run study:balance --curve=fixed --competing --population=200 | bun scripts/report-attack-budget.ts > docs/attack-budget-cap50-200.json
bun run study:balance --curve=fixed --competing --population=400 | bun scripts/report-attack-budget.ts > docs/attack-budget-cap50-400.json
```
