# Training gold with the established 17 plans

`bun run study:balance --rates > docs/balance-17-rates.json` uses the [original expanded assignment](standings-expanded.md): 20 balanced lords, five per specialist and five per ordered 4/2/1/1 combination. Every plan has equal representation of each race. [Results](balance-17-rates.json) use three matched seeds per rate, 750 gold, day-one arrivals, 90 days, equipped adaptive training, investment-time credits, full care at 2 HP/gold, 15-minute recovery, up to three logins and no special attribute.

| XP paid in gold | Balanced titles | Training + attacks titles | Pure training titles | Balanced mean rank | Balanced top 10 |
|---|---:|---:|---:|---:|---:|
| 12% | 3 | 0 | 0 | 54.08 | 4/60 |
| 15% | 1 | 2 | 0 | 50.58 | 5/60 |
| 17% | 3 | 0 | 0 | 46.47 | 8/60 |
| 20% | 3 | 0 | 0 | 44.57 | 8/60 |

At 20%, training + slots averaged rank 9.93 with 9/15 top-ten finishes but no titles. Titles measure first place by cumulative lord XP, not average rank. The 12 seasons use fewer starting conditions than the historical 54-season study.

# Archived exploratory 20-plan comparison

The following results used a different population. The commands below describe the old runner; the current runner exclusively uses the established 17 plans.

Goal: a balanced investment should be competitive for titles, top-ten finishes and mean rank. No plan receives a direct bonus. This pilot uses 20 plans × 5 lords, one per race per plan. The original five face twelve single-point shifts from balanced and three 4/2/1/1 specialists (attacks-training, training-attacks, salary-attacks). The twelve keep the first four decisions and change one of the next four. `A/S/W/T` means attacks, salary, slots, training; the cycle repeats every eight points. Positions use cumulative lord XP.

Each setting reuses seeds 1001–1003, with shopping rotations 0/2/1 respectively. All 100 start on day one with 750 gold. Use equipped adaptive training, up to three logins, full care, 2 HP/gold and 15-minute recovery. Training victories pay 20% of awarded personal XP rounded to nearest gold, no revival cap, unless testing a different rate. Each plan has 15 entries per setting. Three seeds are exploratory; IDs, login times and purchasing policies are not fully crossed.

## Training credits and XP

### Guide rule: matched XP-only sweep

`bun run study:balance --rates` runs [nine guide-rule seasons](balance-guide-rates.json). Compare with the three `purchase` seasons at 20% in [the baseline](balance-plans.json), verified by rerunning `bun run study:balance`. No special attribute. All four rates use the same three seeds and 20 plans. Each title went to a plan one point away from balanced.

| Gold as % of XP | Winners in seed order (A/S/W/T) | Balanced mean rank | Balanced top 10 | Berserker buyers / 300 |
|---|---|---:|---:|---:|
| 12% | 2123, 2312, 2213 | 58.27 | 1 | 2 |
| 15% | 2123, 2321, 3122 | 59.80 | 0 | 5 |
| 17% | 3122, 1223, 2123 | 46.73 | 1 | 3 |
| 20% | 2123, 1223, 2123 | 42.27 | 1 | 4 |

Across rates, 2/1/2/3 won five titles, 1/2/2/3 had 27 top-ten finishes, and training specialists had the best mean rank (13.73) but no titles. Exact balance took three top-ten places and no titles. At 20%, exact balance averaged 150,945 training gold versus 157,612 PvP gold. These are repeated populations, not twelve independent seeds.

### Historical comparison

[Archived comparison](balance-plans.json). The simulator now follows the guide exclusively. `bun run study:balance` reproduces the `purchase` and `tiered` rows only. The current-roster and single-session models are retired.

| Daily allowance above five | Best mean rank | Champions | Balanced mean rank |
|---|---|---|---:|
| Training points × current roster | +training−salary (8.53) | 3 +training−salary | 37.07 |
| Add owned warriors at each training investment | Training (13.33) | 2 +training−salary, 1 +training−attacks | 42.27 |
| Add one per training investment | Training (16.73) | 2 +salary−attacks, 1 +training−salary | 54.27 |
| Owned at investment, tiered XP | Training (13.93) | 2 +training−salary, 1 +salary−attacks | 44.33 |

The [Iceman guide](iceman-newbie-guide.md) suggests counting warriors at investment time. The trial counts them before that level's shopping. Tiered XP reduces XP per trainer level from 15 to 12 at warrior level 50 and 10 at 75.

With current-roster credits, `ASWTATWT` (2/1/2/3) took 10 of 30 top-ten places, `ASWTTSWT` (1/2/2/3) took 9, and `ASWTASWT` (2/2/2/2) took 2. The champion plan averaged 6,088 sessions and earned 896,888 training gold versus 200,644 PvP gold. It is strong but training dominates its income.

[Archived XP-only rate sweep](balance-rates.json). New `bun run study:balance --rates` runs use the guide instead.

Holding current-roster credits, 2/1/2/3 won 2, 2 and 3 titles at 12%, 15% and 17%. Exact balance won none. The earlier five-plan study did not include these close alternatives.

## Special warrior attribute

[Results](balance-special.json) · `bun run study:balance --bonus=purchase > docs/balance-special.json`

The [guide](beginners-guide.md#special-attribute) describes one random warrior attribute for all warriors for the whole round. The study enumerates all six instead of drawing one at random. Each receives three seasons with the at-investment credit rule. Apply a trial +10% after equipment and personal upgrades, rounded to nearest integer, to all owned warriors including recruits in training and PvP, not NPC trainers. Plans are fixed and cannot react to the bonus. No live random selection or disclosure rule is implemented.

| Boost | Champions out of three |
|---|---|
| HP | 1 each: +attacks−salary, +training−attacks, +training−salary |
| Damage | 2 +training−salary, 1 training |
| Defense | 3 +training−salary |
| Accuracy | 3 +training−salary |
| Agility | 1 each: balanced, training, +attacks−salary |
| Speed | 2 +attacks−salary, 1 +training−salary |

2/1/2/3 took 10 of 18 titles but averaged rank 25.7. Training specialists averaged 12.9. The exact balanced plan averaged 46.3 and won once. These are repeated variations of three populations, not 18 independent samples.
