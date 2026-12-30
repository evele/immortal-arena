# Comparing lord progression over 90 days

[Interactive curve chart in Spanish](curvas-lord.html)

The quadratic trial preserved early progression best among the three new variants. It matched the control's day 30 mean to two decimal places and produced the highest champion levels of the new trials. None of the three reached level 50. The later [12-hour trials](reset-12h.md) informed the selection of quadratic 10–20.

| Equal-level wins | Wins to 55 | XP to 55 | Mean level on day 30 | Day 60 | Day 90 | Mean champion level | Highest level |
|---|---:|---:|---:|---:|---:|---:|---:|
| [Fixed 10](attack-budget-cap50-400.json) | 540 | 445,500 | 8.36 | 18.45 | 30.62 | 50.83 | 55 |
| [Log 10–20](attack-budget-logarithmic-400.json) | 962 | 844,500 | 6.40 | 12.39 | 18.51 | 33.27 | 36 |
| [Log 10–15](attack-budget-log15-400.json) | 751 | 646,770 | 7.28 | 14.71 | 22.69 | 40.13 | 44 |
| [Linear 10–20](attack-budget-linear-400.json) | 832 | 767,610 | 7.87 | 15.93 | 24.11 | 40.53 | 43 |
| [Quadratic 10–20](attack-budget-quadratic-400.json) | 753 | 708,300 | 8.36 | 17.75 | 27.58 | 44.08 | 47 |

The log 10–15 and quadratic curves differ by only two equal-level wins through level 55. The quadratic schedule postpones more of those wins until later levels. It kept the ten-win cost through level 11. At level 10 the log 10–15 curve already required 13. Earlier level-ups can unlock more resources and attacks sooner, so the timing of the cost matters.

| Curve | Reached 30 | Reached 40 | Reached 45 | Balanced titles | Attack-first titles |
|---|---:|---:|---:|---:|---:|
| Fixed 10 | 23,253 | 1,200 | 583 | 64 | 9 |
| Log 10–20 | 200 | 0 | 0 | 25 | 63 |
| Log 10–15 | 1,226 | 119 | 0 | 36 | 46 |
| Linear 10–20 | 1,505 | 174 | 0 | 22 | 58 |
| Quadratic 10–20 | 6,504 | 404 | 66 | 41 | 36 |

Milestones count entries out of 36,000 per curve. Titles count seasons out of 90. Attack-first groups the attack specialist and its three variants, together 20% of entries, the same share as balanced. Other plans can also win.

## Trial design

Use the [same conditions as the earlier trial](logarithmic-progression.md#method). Three new curves add 270 seasons. Reuse the two earlier controls. Each curve combines six seeds, three arrival schedules and five rotations of healing policies. Each season has 400 lords. All start on day one or 200 start and 20 or 40 join daily. Initial assignments match across curves. The same six seeds recur across schedules and rotations.

| Mean champion level | All on day one | 20 daily | 40 daily |
|---|---:|---:|---:|
| Log 10–15 | 40.47 | 39.97 | 39.97 |
| Linear 10–20 | 41.13 | 40.37 | 40.10 |
| Quadratic 10–20 | 44.47 | 44.07 | 43.70 |

For current level L, set x = (L − 1) / 49. Round wins to the nearest integer before multiplying by 30 × L. Sum the XP requirements and carry surplus XP across levels. Level 50 is an anchor. Curves continue beyond it.

- Log 10–15 uses 10 + 5 × ln(L) / ln(50).
- Linear 10–20 uses 10 + 10 × x.
- Quadratic 10–20 uses 10 + 10 × x².

The inverse function of the natural logarithm is exponential. Its reciprocal 1 / ln(L) is undefined at 1 and decreases for L above 1. The quadratic trial models increasing costs with a gentle start.

## Reproduction

```sh
for curve in log15 linear quadratic; do
  bun run study:balance --competing --population=400 --curve="$curve" |
    bun scripts/report-attack-budget.ts > "docs/attack-budget-$curve-400.json"
done
```

## Gentler quadratic curves

Repeat the 400-lord study above for each value of N using 10 + (N − 10) × x². Each trial uses 90 seasons. The costs below count same-level victories through level 54.

| Curve | Wins to reach 55 | Mean lord level | Mean champion level | Maximum | Entries at 50+ | Balanced titles | Attack-first titles |
|---|---:|---:|---:|---:|---:|---:|---:|
| [10–12](attack-budget-quadratic12-400.json) | 580 | 30.13 | 49.00 | 53 | 56 | 62 | 12 |
| [10–14](attack-budget-quadratic14-400.json) | 624 | 29.37 | 47.40 | 51 | 15 | 57 | 19 |
| [10–16](attack-budget-quadratic16-400.json) | 666 | 28.75 | 46.14 | 49 | 0 | 54 | 25 |

No lord reached 55 in these 270 seasons. The 10–12 trial came closest but reduced level 50 entries from 176 to 56 compared with the fixed control. Use the reproduction command above with quadratic12, quadratic14 and quadratic16.
