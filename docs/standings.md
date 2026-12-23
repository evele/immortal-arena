# Season standings and PvP records

Open [the interactive standings](standings.html) for all 100 positions in each of 54 seasons. The [summary data](standings.json) also includes head-to-head results by investment plan, arrival cohort and shopping policy. The report uses cumulative lord XP as a provisional ranking. The [design](current-decisions.md) has no final seasonal scoring rule. Defense earns no XP. Rankings by wins in attack or by total wins are alternative views only. Ties share a place and skip the next place.

The run repeats the [equipment and trading experiment](equipment-trade.md). Every previously measured field matched the earlier 5,400 records. New counters capture defenses and opponents, plus XP on calendar days 30 and 60. Every PvP fight appears once as an attack and once as a defense. Count only attacks for the 4,436,625 unique matches.

## Final positions by lord point allocation

Each plan covers 20 lords per season × 54 seasons = 1,080 entries. Both training modes have the same number of worlds. Top 10 includes champions. Bottom 10 includes the last place.

| Plan | Mean rank / 100 | Best–worst | Titles | Top 10 | Bottom 10 | Last |
|---|---:|---:|---:|---:|---:|---:|
| Balanced | 20.03 | 1–57 | 54 | 364 | 0 | 0 |
| Extra attacks | 36.53 | 3–78 | 0 | 176 | 0 | 0 |
| Salary | 44.20 | 13–91 | 0 | 0 | 4 | 0 |
| Training | 64.99 | 18–92 | 0 | 0 | 17 | 0 |
| Warrior slots | 86.75 | 60–100 | 0 | 0 | 519 | 54 |

All 54 XP leaders used the balanced plan and recruit-first purchases. The extra attack plan led offensive wins in 52 seasons, balanced in two. Only one lord led both rankings in the same season. For example, with equipped training, all starting on day 1, seed 1001 and rotation 1, L049 earned 521,819 XP from 773 attack wins and 15 draws. L055 earned 462,917 XP from 1,140 attack wins and one draw, placing seventh. XP varies with lord level and opponent level gap.

## Combat results

Counts are mean outcomes per lord over 90 calendar days, including later arrivals. Rates divide wins by all fights on that side, including draws.

| Plan | Attack wins | Attack draws | Attack losses | Attack win rate | Defense win rate |
|---|---:|---:|---:|---:|---:|
| Balanced | 541.0 | 9.3 | 351.2 | 60.01% | 50.94% |
| Extra attacks | 550.6 | 1.8 | 878.4 | 38.48% | 33.47% |
| Salary | 390.2 | 2.4 | 240.3 | 61.65% | 59.73% |
| Training | 322.8 | 0.9 | 272.2 | 54.18% | 55.59% |
| Warrior slots | 221.4 | 1.4 | 324.2 | 40.48% | 53.05% |

These are fixed strategies with nearest-level targeting. The rotations share seeds and starting conditions. They do not measure optimal human play.

## Reproduce

Run from the repository root. The reporter writes the offline HTML and prints the summary JSON.

```sh
{
  for seed in 1001 1002 1003; do
    for batch in 0 10 5; do
      bun run study:equipment "$seed" "$batch"
      bun run study:equipment "$seed" "$batch" --armed
    done
  done
} | bun run report:standings > docs/standings.json
```
