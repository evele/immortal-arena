# One lord point per attack

Every lord point spent on attacks raises the allowance by one on subsequent resets. The previous rule charged two points from 25 to 26 and for every increase thereafter. The four-reset bank cap and the limit of one attack per rival per reset remain unchanged.

Compare the [archived 12-hour trials](reset-12h.md) with the updated cost. Each curve covers 30 matched seasons, 400 lords each, with two seeds, three arrival schedules and five care rotations. Lord starting assignments and login schedules match. Battles and later decisions may diverge.

| Curve and cost | Mean level | Mean champion level | Highest level | Berserker buyers out of 12,000 | Mean purchase day |
|---|---:|---:|---:|---:|---:|
| [10–20 previous](reset-12h-quadratic.json) | 54.07 | 76.03 | 78 | 5,057 | 79.38 |
| [10–20 one point](one-point-quadratic.json) | 54.03 | 76.07 | 79 | 4,996 | 79.29 |
| [10–18 previous](reset-12h-quadratic18.json) | 56.69 | 80.03 | 83 | 5,362 | 75.88 |
| [10–18 one point](one-point-quadratic18.json) | 56.72 | 80.00 | 82 | 5,302 | 75.74 |

For 10–20, 2,280 entries finished with more than 25 attacks per reset, all from attack-first plans. For 10–18, 2,297 did so, including 2,294 attack-first entries. Only increases beyond 25 directly change the point cost. Winning XP increased in 15 of 30 paired seasons for each curve.

## Attack-first plans

These four plans together have 2,400 entries per curve. Values are means per lord over the season except the final column, which counts entries finishing in the top ten.

| Curve and cost | Issued | Used | Expired | Final balance | Mean level | Top ten |
|---|---:|---:|---:|---:|---:|---:|
| 10–20 previous | 3,173.05 | 2,507.86 | 604.36 | 60.83 | 50.15 | 10 |
| 10–20 one point | 3,278.15 | 2,534.27 | 667.13 | 76.75 | 50.06 | 10 |
| 10–18 previous | 3,224.66 | 2,532.85 | 628.08 | 63.73 | 52.26 | 7 |
| 10–18 one point | 3,354.97 | 2,568.52 | 705.23 | 81.22 | 52.23 | 7 |

## Reproduction

The current simulator uses one point at every level. The old rule is preserved in the archived results.

```sh
for curve in quadratic quadratic18; do
  bun run study:balance --competing --population=400 --12h --pilot --curve="$curve" |
    bun scripts/report-attack-budget.ts --pilot > "docs/one-point-$curve.json"
done
```
