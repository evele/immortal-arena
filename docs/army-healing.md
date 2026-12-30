# Apothecary costs at lord levels 50 and 55

These results and methods predate the [current healing rule](daily-loop-and-recovery.md). The simulator now rejects the entire group order if the lord cannot afford it.

**Candidate for further testing:** charge one gold per four missing HP, rounded up per warrior, with free recovery every 15 minutes. At two HP per gold, a typical full army revival costs more than a same-level win at both milestones. The four-HP rate leaves room for other purchases while healing still absorbs about half of PvP income in the full treatment trial.

## Cost of reviving an entire army

| Lord level | Armies | Mean warriors | Mean HP | Same-level win | Revival at 2 HP/gold | Revival at 4 HP/gold |
|---|---:|---:|---:|---:|---:|---:|
| 50 | 49 | 10.31 | 1,906 | 750 | 954 | 478 |
| 55 | 29 | 11.83 | 2,331 | 825 | 1,166 | 585 |

## Five attack opportunities, 15-minute recovery

Gold figures are session means. Net equals PvP rewards minus paid healing. A shortfall means at least one requested treatment was unaffordable. Each session can have a shortfall and still complete all attacks with a partial army.

| Level | Policy | HP/gold | Earned | Spent | Net | Completed | Shortfall | Net loss |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| 50 | Wait | — | 1,021 | 0 | 1,021 | 31/490 | 0/490 | 0/490 |
| 50 | Full | 2 | 2,040 | 1,990 | 50 | 436/490 | 204/490 | 255/490 |
| 50 | Revive | 4 | 2,145 | 1,019 | 1,127 | 481/490 | 77/490 | 91/490 |
| 50 | Full | 4 | 2,268 | 1,171 | 1,097 | 474/490 | 77/490 | 101/490 |
| 50 | Full | 8 | 2,323 | 624 | 1,699 | 478/490 | 40/490 | 35/490 |
| 55 | Wait | — | 1,189 | 0 | 1,189 | 16/290 | 0/290 | 0/290 |
| 55 | Full | 2 | 2,861 | 3,019 | −157 | 290/290 | 7/290 | 162/290 |
| 55 | Revive | 4 | 2,687 | 1,343 | 1,344 | 290/290 | 0/290 | 38/290 |
| 55 | Full | 4 | 2,886 | 1,528 | 1,358 | 290/290 | 0/290 | 34/290 |
| 55 | Full | 8 | 2,886 | 774 | 2,112 | 290/290 | 0/290 | 10/290 |

At four HP per gold, extending the reset from 15 to 30 to 60 minutes lowers mean full-treatment net from 1,097 to 908 to 728 at level 50 and from 1,358 to 1,092 to 931 at level 55. Full treatment and revival alone are close on average at 15 minutes. A player who waits keeps a similar amount of gold but initiates fewer battles (2.86 and 2.97 on average), limiting XP opportunities.

## Method and limitations

Run `bun run study:army-healing > docs/army-healing-results.json` for [all 54 settings](army-healing-results.json). The [opening study](apothecary.md) covers single starters.

- Three 100-lord seasons with 750 starting gold, simultaneous arrival, seeds 1001–1003 and shopping rotations 0–2 respectively. Use balanced personal stats, armed training, vacant slots first and revised equipment rules. Capture armies and balances immediately after shopping when first reaching each milestone. Only lords reaching the milestone qualify. The same lord can appear at both levels.
- Pool the snapshots separately by level. Each trial starts at full health. Replay each pool with ten schedules (seeds 8001–8010). Counts include repeated observations of the same armies. These are synthetic peer groups, not simultaneous standings.
- Each lord starts at a random minute in the first hour and tries five attacks five minutes apart with sub-minute jitter. Pick a random living opponent, allowing repeats. Incoming attacks can occur before the first attempt. Both sides keep exact wounds until healing or a global reset. Dead warriors are treated first in roster order, then wounded survivors under full treatment. Skip unaffordable treatments. No charge after the last attack.
- This isolates PvP cash flow. The seasons supplying snapshots still use full health for every battle. The replay excludes salary, training, shopping and progression and uses five opportunities regardless of daily allowance. Everyone follows the same policy. Next test training and repeated expenses over a season before fixing the tariff.
