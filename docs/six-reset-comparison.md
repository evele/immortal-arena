# Six-reset carryover

Compare the [four-reset attack bank with no training carryover](one-point-quadratic.json) and [six resets for both](bank6-quadratic.json). Both use quadratic 10–20, one point per attack, 90 days and 12-hour resets. Each run covers 30 seasons of 400 lords, matched across two seeds, three arrival schedules and five care rotations. All 12,000 starting assignments and empty-window counts matched. For each lord, credits issued equaled actions completed plus overflow plus final balance for both resources.

| Season measure | Previous | Six resets |
|---|---:|---:|
| Mean level | 54.03 | 53.86 |
| Mean champion level | 76.07 | 76.33 |
| Highest level | 79 | 79 |
| Berserker buyers | 4,996 | 5,355 |
| Mean purchase day among buyers | 79.29 | 78.05 |
| Mean attacks completed | 1,798.62 | 1,796.24 |
| Mean training sessions completed | 4,536.03 | 6,073.71 |
| Training credits expired | 24.76% | 0.03% |
| Mean training credits left | 0 | 5.94 |
| Mean training gold | 423,972 | 570,585 |
| Mean PvP gold | 370,137 | 375,101 |
| Mean healing cost | 383,979 | 435,026 |
| Mean final gold | 142,713 | 212,174 |
| Median final gold | 3,874 | 5,080.5 |

Full-care lords took 215 of 300 top-ten finishes, up from 147. Last-visit payment fell from 141 to 83. Each policy has 2,400 entries. This change coincides with higher gold rewards from completed training, particularly for full care. Both caps changed together. The simulator processes training consecutively with no time cost, so the result depends on that assumption.

Across the pooled sample, the richest tenth held 82.8% of final gold, down from 87.3%. Entries with at least one million rose from 488 to 895. This measures balances and says nothing directly about price changes.

Run the six-reset trial with `bun run study:balance --competing --population=400 --12h --pilot --curve=quadratic --armed | bun scripts/report-attack-budget.ts --pilot`.
