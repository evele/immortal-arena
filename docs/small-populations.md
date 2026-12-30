# Small populations without NPCs

[Season results](small-populations.json) cover 30 seasons per size. The 400-lord reference comes from the [earlier barehand pilot](bank6-barehand.json). All players are simulated under human player rules with nearest-level targeting. There are no filler opponents.

| Lords | Attacks spent / issued | Mean expired | Visited resets blocked | Champions blocked | Mean level | Champion level | Berserker buyers |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 10 | 45.28% | 710.97 | 71.07% | 89.56% | 18.79 | 32.43 | 0% |
| 20 | 60.17% | 592.38 | 42.64% | 66.51% | 28.82 | 45.77 | 0% |
| 30 | 69.39% | 480.54 | 25.87% | 50.10% | 35.77 | 54.80 | 2.11% |
| 50 | 78.28% | 357.57 | 12.32% | 40.27% | 43.27 | 63.20 | 18.93% |
| 100 | 83.08% | 287.71 | 3.82% | 33.77% | 49.48 | 68.97 | 31.03% |
| 400 | 86.91% | 224.79 | — | — | 54.22 | 73.90 | 46.28% |

A blocked reset is a 12-hour window with at least one visit whose final attack attempt found no eligible opponent. Repeated visits count once. The earlier reference counted individual failed searches (1.16 per lord per season), so its reset percentages are unavailable.

In all five new sizes, players who ended a reset blocked had already initiated at least one fight that reset. Nobody failed a search because every other lord was outside the level range. Level spread still narrows the pool. With 10 players, 69.85% of visited resets ended with every in-range rival already attacked and 1.22% with all remaining in-range rivals down. At 100 players, the corresponding shares were 3.29% and 0.53%.

Unused attacks carry forward. Only overflow expires. The report groups overflow by what happened in the preceding window (blocked, missed, other). Past balances can span six grants and target checks precede healing, so these groups cannot establish a single cause.

For each lord, sum the number of other players already enrolled across visited resets. This gives an optimistic attack ceiling even if everyone is alive and in range. With observed attendance and grants, at least 31.62% of attacks at 10 players could never be spent, versus 7.34% at 20 and 2.56% at 30. The report also subtracts observed closing balances for a conservative bound on expired attacks under the same conditions.

## Scope

Two seeds, three arrival schedules and five care rotations per size. All join on day one or half join then and the rest arrive over five or ten days. Fractional arrivals use evenly spaced midpoints. Below 100 players the 17 investment plans have their usual proportions across the pilot as a whole. Each world has equal numbers per care policy. Players continue visiting daily until day 90. Real churn, subjective impressions of an empty arena and NPC effects remain unmeasured.

Keep any future NPC support optional. At launch, monitor exhausted opponents per visited reset by level alongside active population before choosing whether to enable it. The original game had no NPC lords.

## Reproduction

```bash
for n in 10 20 30 50 100; do
  bun run study:balance --competing --pilot --availability --population="$n" > "/tmp/availability-$n.json"
done
bun scripts/report-availability.ts /tmp/availability-{10,20,30,50,100}.json > docs/small-populations.json
```
