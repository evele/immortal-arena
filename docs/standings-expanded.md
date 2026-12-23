# Season standings with 17 investment plans

[Interactive standings](standings-expanded.html) · [Results by training mode and combined](standings-expanded.json) · [Previous five-plan comparison](standings.md)

The original 20 balanced lords retain their IDs and 2/2/2/2 cycle. Each other 20-lord priority group splits into four groups of five. Each specialist retains its 5/1/1/1 cycle. A two-priority plan assigns 4 points to the first attribute, 2 to the second and 1 to each remaining attribute. The simulator changes the second point in the original eight-point sequence to the secondary priority. Each variant includes one starting warrior of each race per world. Purchase policy rotates independently.

The [same rules](equipment-trade.md) apply across 54 seasons of 100 lords over 90 days. There are 27 seasons per training mode. The three seeds, three arrival schedules and three shopping rotations per mode reuse starting conditions. Some plans can have one more founder than others in staggered cohorts. These are descriptive results for the requested plans. Final position uses cumulative lord XP with shared ranks on ties.

## Results

Top 10 rate is the fraction of each plan's entries finishing in positions 1–10. The balanced plan has four times the entries of any other plan. Attack and defense percentages use all fights in the respective role including draws.

| Point allocation | Entries | Mean rank | Titles | Top 3 | Top 10 | Top 10 rate | Last 10 | Attack wins | Defense wins |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Balanced | 1080 | 24.96 | 54 | 146 | 347 | 32.1% | 0 | 57.93% | 48.72% |
| Attacks + Slots | 270 | 29.56 | 0 | 14 | 85 | 31.5% | 0 | 45.06% | 39.00% |
| Attacks + Salary | 270 | 41.81 | 0 | 1 | 43 | 15.9% | 0 | 42.04% | 33.24% |
| Salary + Slots | 270 | 42.71 | 0 | 0 | 2 | 0.7% | 0 | 63.35% | 60.47% |
| Salary + Attacks | 270 | 44.51 | 0 | 0 | 9 | 3.3% | 0 | 48.13% | 43.36% |
| Slots + Salary | 270 | 47.83 | 0 | 0 | 1 | 0.4% | 7 | 62.07% | 65.00% |
| Attacks | 270 | 48.99 | 0 | 0 | 27 | 10.0% | 0 | 34.52% | 30.65% |
| Salary | 270 | 50.71 | 0 | 0 | 0 | 0.0% | 6 | 59.51% | 56.41% |
| Attacks + Training | 270 | 50.90 | 0 | 1 | 25 | 9.3% | 0 | 37.29% | 35.99% |
| Salary + Training | 270 | 52.73 | 0 | 0 | 0 | 0.0% | 0 | 59.41% | 59.19% |
| Slots + Attacks | 270 | 61.93 | 0 | 0 | 0 | 0.0% | 73 | 44.37% | 55.91% |
| Training + Slots | 270 | 62.01 | 0 | 0 | 1 | 0.4% | 13 | 57.15% | 61.29% |
| Training + Salary | 270 | 63.11 | 0 | 0 | 0 | 0.0% | 6 | 55.78% | 58.90% |
| Training + Attacks | 270 | 65.89 | 0 | 0 | 0 | 0.0% | 13 | 42.92% | 48.05% |
| Slots + Training | 270 | 74.03 | 0 | 0 | 0 | 0.0% | 96 | 50.81% | 62.66% |
| Training | 270 | 76.33 | 0 | 0 | 0 | 0.0% | 64 | 50.11% | 56.54% |
| Slots | 270 | 97.09 | 0 | 0 | 0 | 0.0% | 262 | 26.94% | 47.48% |

Balanced lords won all 54 XP titles. Attacks + Slots accounted for 14 of the other 16 podium finishes. Across 4,415,609 fights, attackers won 2,176,777, defenders won 2,216,176 and 22,656 ended in draws. The HTML lets you compare rankings by XP, offensive wins or combined wins.

## Reproduce

Run in the repository root. The reporter writes a separate HTML file for the expanded study. Omitting the expanded flag retains the original five-plan season design.

```sh
{
  for seed in 1001 1002 1003; do
    for batch in 0 10 5; do
      bun run study:equipment "$seed" "$batch" --expanded
      bun run study:equipment "$seed" "$batch" --expanded --armed
    done
  done
} | bun run report:standings > docs/standings-expanded.json
```
