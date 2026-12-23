# Warrior progression over 90 days

> Historical results with superseded progression assumptions. The current scripts use [revised point allocation](warrior-catchup.md#point-allocation). See the [updated season comparison](equipment-trade.md) for current results.

The [season control](season-study.md) uses the old training proxy. This trial replaces it with individual V2 duels, [personal XP](training.md#reward-trial) and stat points. It keeps the same 100 lords, three arrival schedules, ten-win lord curve, upgrades before slots, no catch-up and no equipment. The results are simulation estimates.

## Assumptions

- On attack wins, divide one warrior pool equal to the lord reward among surviving attackers. Award whole XP and rotate the first extra point by cumulative previous pool size modulo survivor count. A draw still rewards the lord. In this run warriors receive zero on PvP draws, defense and losses. PvP XP can grant several levels. Replacing a warrior discards all its progress.
- Spend all credits each reset after purchases. Allocate in rotation or concentrate on the highest-priced warrior, breaking ties by roster order. A purchase can change the target. A training point adds one session per owned warrior per reset.
- Use a neutral linear trainer at 75% of class unlock level rounded to nearest, minimum 1. Move up one after four consecutive wins and down one on a draw or defeat. Stop raising difficulty at ten times personal level because the XP reward stops growing. Use full health, the lord's level for the action limit and a separate seeded training random stream.
- Apply +6% of one base stat per personal level, rounding after stacking. Cycle HP, Damage, Defense, Accuracy, Agility and Speed for balanced growth. In the sensitivity runs everyone invests in the same single attribute. These runs measure changes in the whole world, not the competitive advantage of one build against another.

## Reproduce

Run from the project root. Each invocation emits all three schedules. The [summary](progression-results.json) counts XP from all recruits, including those later replaced. Warrior levels describe the roster on day 90. Best per lord averages each final roster's highest personal level.

```sh
{
  for seed in 1001 1002 1003 1004 1005; do bun run simulate:progression balanced "$seed"; done
  for seed in 1001 1002 1003 1004 1005; do bun run simulate:progression balanced "$seed" --focus; done
  for stat in hp damage accuracy speed; do bun run simulate:progression "$stat" 1001; done
} | bun run report:progression > docs/progression-results.json
```

## Findings

Five seeds across three schedules produced 1,500 lords per policy. The control averaged lord level 56.25 with 8.49% PvP draws.

| Day 90 or season metric | Spread | Concentrated |
|---|---:|---:|
| Mean lord level | 55.73 | 56.34 |
| Bought Dwarf Berserker | 60.07% | 61.73% |
| PvP draw rate | 11.32% | 13.29% |
| Training share of warrior XP | 65.31% | 70.79% |
| XP retained on final roster | 50.80% | 60.15% |
| Median personal level | 21 | 13 |
| Mean highest personal level per lord | 26.03 | 50.79 |
| Highest personal level | 53 | 166 |
| Final warriors at level 100 or above | 0 | 52 |

All 52 were Dwarf Berserkers. The training investment plan accounted for 49. Each seed produced 7–12 across its three worlds. The level 166 recruit was bought on day 73. The cost-based policy automatically redirects all sessions to an expensive late purchase. Test the daily credit formula before tuning XP per victory. Compare one extra daily session per point against one per owned warrior per point while keeping the same XP split.

Late entry remains difficult. Under spread training with five arrivals per day, founders averaged lord level 61.13 versus 29.64 among day 11 arrivals. Their Berserker purchase rates were 70.8% and 8% respectively (250 founders, 25 last arrivals).

In the single-seed sensitivity check (1001, three schedules, spread sessions), PvP draw rates were 11.26% balanced, 50.49% HP, 0.25% Damage, 0.33% Accuracy and 10.07% Speed. Test mixed builds before settling the 6% bonus.
