# Apothecary across a 90-day season

These results and methods predate the [current healing rule](daily-loop-and-recovery.md). The simulator now rejects the entire group order if the lord cannot afford it.

Run `bun run study:recovery > docs/recovery-results.json` from the repo root. The [results](recovery-results.json) include individual `top10` standings by cumulative lord XP and separate `byPlan` averages. Display names use ID + 1.

## Who finished first?

Balanced won [54/54 original seasons](standings.md). In the timed trial, balanced won both healthy controls and attacks won all ten persistent-wound settings. These settings reuse **one seed**, not ten independent replications. The wait setting has no paid treatment, so pricing alone cannot explain the reversal.

| Armed training, 15 minutes | Champion | Plan | XP | Top 10: attacks / balanced / salary |
|---|---|---|---:|---|
| Healthy control | L049 | Balanced | 544,759 | 4 / 6 / 0 |
| Wait | L100 | Attacks | 463,379 | 7 / 3 / 0 |
| Full, 4 HP/gold | L100 | Attacks | 833,496 | 10 / 0 / 0 |
| Mixed, 4 HP/gold | L085 | Attacks | 908,047 | 8 / 2 / 0 |

## First run

Armed training. Season means per lord except Berserker buyer counts (out of 100) and mean day among buyers.

| Care | HP/gold | Minutes | Lord level | Training bill | PvP bill | Net income | Buyers | Day |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Full | 2 | 15 | 43.00 | 37,416 | 72,447 | 62,586 | 2 | 86.0 |
| Full | 4 | 15 | 49.04 | 33,420 | 70,004 | 118,472 | 18 | 78.4 |
| Full | 8 | 15 | 53.39 | 27,461 | 52,979 | 181,054 | 39 | 78.9 |
| Full | 4 | 30 | 47.72 | 31,870 | 72,732 | 107,151 | 14 | 75.9 |
| Full | 4 | 60 | 44.64 | 27,364 | 69,559 | 93,661 | 14 | 78.9 |
| Mixed | 4 | 15 | 50.53 | 14,677 | 81,665 | 138,393 | 20 | 76.1 |
| Revive | 4 | 15 | 46.05 | 10,874 | 62,683 | 124,057 | 16 | 79.4 |
| Wait | — | 15 | 35.23 | 0 | 0 | 120,710 | 1 | 90.0 |
| Healthy control | — | — | 38.61 | 0 | 0 | 145,358 | 10 | 87.1 |

At 4 HP/gold every 15 minutes, mixed care missed 161 training opportunities versus 268 under full treatment. Armed versus barehanded mixed care raised the average highest warrior level from 45.35 to 64.10, with similar lord levels (50.34 and 50.53).

Full treatment at 4 HP/gold produced 13 attack-first and 5 salary-first buyers. Mixed care produced 12 attack-first, 5 balanced and 3 salary-first buyers. Neither army nor training specialists unlocked the Berserker even at 8 HP/gold under full care. Compare multiple seeds and stagger training before choosing a tariff. Check attacker win rates against wounded defenders: attackers can pay before fights while defenders cannot, a possible explanation for the healthy control's lower progression.

## Trial design

- One exploratory world per setting, seed 1001, 100 lords joining day one, 750 gold before the starter purchase. Same five investment plans, equipment rotation 0, fill vacancies first, resale and armour weaknesses enabled. Training focuses on a protected veteran or strongest recruit, with balanced stat allocation. Barehanded removes all equipment bonuses for training only.
- Daily salary, purchases and attack allowances precede the timed session. Each lord starts at a random time in the first hour, attempts the whole training allowance in one burst, then tries one attack immediately and one every five minutes for the opening bank. Other lords can attack before, during or after that session. A failed opportunity keeps its credit for tomorrow, subject to the four-day bank cap. At most one attack per opponent per day.
- Global recovery restores everyone, including fallen warriors. It never refills attack or training credits. Within an interval, missing HP follows the warrior through slot changes and new max HP increases. Recruits start healthy. A fallen focus skips training if not revived; no reassignment.
- Full care treats each trainee before training and the attacking army before PvP, fallen first in roster order, only if a target exists. Defenders never pay automatically. Mixed care only revives during training but pays for full care before attacks. Revive only treats fallen warriors everywhere. Wait relies entirely on global recovery. Control ignores damage between actions on the timed schedule. Omitting recovery from `season()` retains the original untimed simulation.
- Each treatment costs `ceil(missing HP / rate)`. A failed purchase leaves HP and gold untouched. Split a combined bill in proportion to HP lost to training and PvP (round training to nearest gold, remainder to PvP). `short` counts unaffordable individual requests, including retries. `noTarget` takes precedence over `dead` if both apply. `expired` counts overflow, `bank` credits left at season end.
- Net income is salary plus battle gold minus both healing bills, before warrior and equipment purchases. `balance` is cash left after all transactions. `day` averages purchase day among Berserker buyers only. `bestWarrior` averages each lord's highest retained warrior level.

These are alternative worlds, not paired individual fights. Different targets, outcomes, purchases and levels change subsequent encounters. A single training burst penalizes waiting; spreading sessions across free recoveries could change the result.
