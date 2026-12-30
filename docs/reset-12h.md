# Twelve-hour reset pilot

These historical controls charged two points after 25 attacks, capped attacks at four resets and discarded unused training. Current simulations bank both allowances for six resets. See the [one-point comparison](attack-upgrades.md) for the updated rule.

The first four 12-hour trials produced Berserker buyers in all 30 seasons. The fixed 24-hour control had one buyer on day 90. The three quadratic 24-hour controls had none.

| Curve | Mean level 24h → 12h | Mean champion level 24h → 12h | 12h maximum | Unlocked | Bought | Mean purchase day |
|---|---:|---:|---:|---:|---:|---:|
| [Fixed 10](reset-12h-fixed.json) | 30.58 → 84.41 | 50.97 → 132.03 | 143 | 11,413 | 8,900 | 70.20 |
| [Quadratic 10–12](reset-12h-quadratic12.json) | 30.11 → 70.92 | 48.93 → 103.20 | 108 | 10,222 | 7,710 | 71.22 |
| [Quadratic 10–14](reset-12h-quadratic14.json) | 29.34 → 64.32 | 47.27 → 91.57 | 95 | 8,638 | 6,672 | 72.46 |
| [Quadratic 10–16](reset-12h-quadratic16.json) | 28.72 → 59.95 | 45.93 → 85.03 | 88 | 7,105 | 5,866 | 73.87 |

Unlock and purchase counts are per 12,000 entries at 12 hours. Holding the daily visit schedule fixed left an average of 47.61 half-day windows without a visit per lord. Unused training rose from 0.22–0.24% to 23.30–24.48% of allowances. With fixed ten-win progression, attacks issued rose from 751 to 2,282 per lord and completed attacks rose from 718 to 1,980. Faster leveling lets lords invest earlier and receive increased allowances on both resets.

| Buyers per 4,000 entries | 400 on day one | 200 then 20 daily | 200 then 40 daily |
|---|---:|---:|---:|
| Fixed 10 | 2,957 | 2,976 | 2,967 |
| Quadratic 10–12 | 2,562 | 2,560 | 2,588 |
| Quadratic 10–14 | 2,228 | 2,229 | 2,215 |
| Quadratic 10–16 | 2,111 | 1,873 | 1,882 |

## Additional curves at 12 hours

Each row uses 30 matched seasons and 12,000 entries. All 150 champions purchased the Berserker. No lord bought it in the five corresponding 24-hour controls. Purchase dates below are means among buyers. The last column counts titles won by the balanced plan.

| Curve | Mean level | Champion level | Maximum | Unlocked | Bought | Buyers | Purchase day | Balanced titles |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| [Quadratic 10–18](reset-12h-quadratic18.json) | 56.69 | 80.03 | 83 | 6,517 | 5,362 | 44.68% | 75.88 | 16 |
| [Quadratic 10–20](reset-12h-quadratic.json) | 54.07 | 76.03 | 78 | 6,388 | 5,057 | 42.14% | 79.38 | 22 |
| [Linear 10–20](reset-12h-linear.json) | 48.63 | 73.47 | 76 | 3,998 | 3,166 | 26.38% | 83.20 | 24 |
| [Logarithmic 10–15](reset-12h-log15.json) | 52.22 | 84.87 | 92 | 5,629 | 4,429 | 36.91% | 79.89 | 20 |
| [Logarithmic 10–20](reset-12h-logarithmic.json) | 39.05 | 65.40 | 71 | 575 | 555 | 4.63% | 83.68 | 16 |

With the same 10 and 20 anchors, 1,891 more entries bought the Berserker under quadratic progression than under linear progression. The average buyer got it 3.82 days earlier. The quadratic 10–18 variant yielded a similar purchase rate to 10–20, but 2,269 buyers purchased by day 75 versus 1,049. Choose between these pacing options based on desired time with the warrior. The two seeds do not establish a definitive ranking.

## Method

Compare 12-hour cycles with the [24-hour control](progression-curves.md) on the same 30 seasons per curve. Each set uses seeds 1001 and 1002, three arrival schedules and five care rotations. Start 400 on day one, or start 200 then add 20 or 40 daily. Each curve covers 12,000 lord entries per reset interval. Reusing two seeds makes this a pilot. The comparison excludes the other four seeds in the earlier 90-season runs.

- Keep 90 calendar days. Global windows start at midnight and noon. Salary is credited automatically at each reset after entry. The first window starts with 750 gold, attacks and training. The simulation shops at each reset and at level-ups.
- Restore the current attack allowance and cap the bank at four allowances. Clear each attacker's used opponents at the boundary. One attack per rival per window remains binding.
- Refresh training without rollover. Use the same up to three daily login times as the 24-hour control. A visit ends at the next login or the reset, whichever comes first. The saver policy pays on the last visit of each window. An unvisited window loses all training and banks attacks subject to the cap.
- Keep free recovery every 15 minutes, the 50% maximum XP penalty, 20% training gold and all 17 investment plans. Each lord level awards one point. Attack investments increase the allowance at every later reset. Training investments count warriors owned when spent. The model has no maximum lord level.
- A purchase day is the calendar day of the first Berserker purchase, averaged across buyers. The simulation prioritizes this purchase once unlocked.

## Reproduction

Use `--24h` for the control. The default is 12 hours. New runs use the current carryover rule. Omit `--curve` for quadratic 10–20. Use `--curve=fixed` for the historical ten-win control. Use `quadratic12`, `quadratic14`, `quadratic16`, `quadratic18`, `quadratic` (10–20), `linear`, `log15` or `logarithmic` (10–20).

```sh
bun run study:balance --competing --population=400 --pilot --24h --curve=quadratic14 > /tmp/control24.json
bun run study:balance --competing --population=400 --pilot --curve=quadratic14 --12h > /tmp/trial12.json
bun scripts/report-reset-trial.ts /tmp/control24.json /tmp/trial12.json
```
