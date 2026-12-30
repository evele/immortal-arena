# Does the order of balanced lord points matter?

[Interactive standings](standings-orders.html) · [Results by training mode and combined](standings-orders.json) · [Previous 17-plan study](standings-expanded.md)

Every season keeps 100 lords. The same 80 specialists and mixed plans compete against 20 balanced lords. Each balanced lord repeats a permutation of attacks, salary, training and warrior slots. The fourth point completes the first cycle. The eighth completes the 2/2/2/2 allocation. The previous balanced sequence was attacks → salary → slots → training. This historical study doubled the point cost beyond 25 attacks.

Each season includes 20 distinct permutations. Six seeds (1001–1006) allow every order to face each combination of five starting races, three arrival schedules, three purchasing policies and two training modes exactly once. That makes 90 entries per order, 60 starting on day one and 30 joining later. The schedules, policies and seeds are shared across runs. These are descriptive results, with some variation in the exact day of late entry. The three original seeds are included.

Positions use cumulative lord XP among all 100 lords on days 30, 60 and 90. A smaller number is a higher finish. Top 10 counts include champions. PvP rates count draws in the denominator. Investment order is the only player rule varied relative to the previous study.

## Final standings

Across 8,672,977 PvP fights, 4,307,227 attackers won, 34,466 matches ended in draws and 4,331,284 defenders won. Balanced lords took 91 of 108 XP titles. The other winners were Attacks + Slots (15), Attacks + Salary (1) and the five-point attack plan (1). Restricting the comparison to the original seeds 1001–1003 yields 43 of 54 balanced titles, down from 54 under the single balanced order. These are outcomes of competing populations. Changes to a lord's opponents affect the rest of the season.

The following groups contain six orders each. Within each order the first investment repeats every four points. This comparison cannot isolate the effect of only the first level-up.

| First investment | Entries | Titles | Top 10 | Mean rank day 30 | Mean rank day 90 |
|---|---:|---:|---:|---:|---:|
| Attacks | 540 | 32 | 144 | 38.71 | 29.69 |
| Salary | 540 | 36 | 158 | 25.34 | 28.52 |
| Training | 540 | 22 | 133 | 41.00 | 31.96 |
| Slots | 540 | 1 | 80 | 60.06 | 37.70 |

## All balanced orders

Each row includes 45 barehanded and 45 equipped training entries. The two title columns count the seasons won in each mode. Remaining columns pool the 90 entries. The study holds total point shares fixed and does not optimize investment decisions.

| Repeating order | Titles barehanded | Titles equipped | Top 10 / 90 | Mean rank | Attack wins | Defense wins |
|---|---:|---:|---:|---:|---:|---:|
| Attacks → Salary → Training → Slots | 3 | 2 | 23 | 29.62 | 55.54% | 48.33% |
| Attacks → Salary → Slots → Training | 5 | 6 | 29 | 22.81 | 59.47% | 49.04% |
| Attacks → Training → Salary → Slots | 3 | 2 | 26 | 28.09 | 56.50% | 48.67% |
| Attacks → Training → Slots → Salary | 4 | 3 | 24 | 26.86 | 56.28% | 48.26% |
| Attacks → Slots → Salary → Training | 0 | 1 | 23 | 34.53 | 53.29% | 48.39% |
| Attacks → Slots → Training → Salary | 1 | 2 | 19 | 36.23 | 52.95% | 50.25% |
| Salary → Attacks → Training → Slots | 4 | 4 | 29 | 26.44 | 59.91% | 50.01% |
| Salary → Attacks → Slots → Training | 5 | 9 | 31 | 21.60 | 61.40% | 49.62% |
| Salary → Training → Attacks → Slots | 0 | 4 | 29 | 28.16 | 58.54% | 50.30% |
| Salary → Training → Slots → Attacks | 5 | 2 | 29 | 24.89 | 62.22% | 51.30% |
| Salary → Slots → Attacks → Training | 0 | 1 | 18 | 35.06 | 54.71% | 48.73% |
| Salary → Slots → Training → Attacks | 1 | 1 | 22 | 34.97 | 57.45% | 52.06% |
| Training → Attacks → Salary → Slots | 1 | 2 | 23 | 31.09 | 55.57% | 49.49% |
| Training → Attacks → Slots → Salary | 4 | 2 | 26 | 28.42 | 56.67% | 49.51% |
| Training → Salary → Attacks → Slots | 3 | 2 | 27 | 30.01 | 57.15% | 50.19% |
| Training → Salary → Slots → Attacks | 3 | 5 | 28 | 26.83 | 60.16% | 51.61% |
| Training → Slots → Attacks → Salary | 0 | 0 | 13 | 37.76 | 53.69% | 51.83% |
| Training → Slots → Salary → Attacks | 0 | 0 | 16 | 37.67 | 55.02% | 51.91% |
| Slots → Attacks → Salary → Training | 0 | 0 | 16 | 36.98 | 53.17% | 50.95% |
| Slots → Attacks → Training → Salary | 0 | 0 | 13 | 38.44 | 53.23% | 52.64% |
| Slots → Salary → Attacks → Training | 0 | 0 | 13 | 34.59 | 54.68% | 51.74% |
| Slots → Salary → Training → Attacks | 1 | 0 | 15 | 36.36 | 56.02% | 54.73% |
| Slots → Training → Attacks → Salary | 0 | 0 | 8 | 39.20 | 54.12% | 54.00% |
| Slots → Training → Salary → Attacks | 0 | 0 | 15 | 40.61 | 54.65% | 54.62% |

## Reproduce

Run from the repository root. The reporter checks all 108 worlds, the per-season roster, balanced permutation coverage and agreement between attack and defense records.

```sh
{
  for seed in 1001 1002 1003 1004 1005 1006; do
    for batch in 0 10 5; do
      bun run study:equipment "$seed" "$batch" --permutations
      bun run study:equipment "$seed" "$batch" --permutations --armed
    done
  done
} | bun run report:standings > docs/standings-orders.json
```
