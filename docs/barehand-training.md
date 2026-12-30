# Training without equipment

Compare [equipped training](bank6-quadratic.json) and [barehand training](bank6-barehand.json) with the quadratic 10–20 curve, one point per attack, 12-hour resets, six-reset banks, 20% training gold and 50% PvP gold. Each run uses 30 seasons of 400 lords. Two seeds recur across three arrival schedules and five care rotations. Starting assignments and empty windows matched for all 12,000 entries.

Training excluded weapon, armour and enchanted item bonuses while retaining personal growth and current wounds. Equipment remained assigned for PvP. The control assigns gear when shopping and focuses a training batch on one warrior. This comparison cannot quantify manual equipment swapping or the gains from moving one weapon between trainees.

| Season measure | Equipped | Barehand |
|---|---:|---:|
| Mean level | 53.86 | 54.22 |
| Mean champion level | 76.33 | 73.90 |
| Maximum level | 79 | 75 |
| Berserker unlocks | 6,520 | 8,220 |
| Buyers | 5,355 | 5,553 |
| Mean purchase day among buyers | 78.05 | 79.38 |
| Mean sessions | 6,074 | 5,943 |
| Gold per session including losses | 93.94 | 28.70 |
| Mean training gold | 570,585 | 170,566 |
| Mean PvP gold | 375,101 | 405,719 |
| Mean spending on training wounds | 73,130 | 78,273 |
| Mean final gold | 212,174 | 9,902 |
| Median final gold | 5,080.50 | 2,413 |

The PvP and training reward formulas were unchanged. With barehand training, 1,210 entries earned more gold training than attacking, down from 4,195. Buyers increased in 18 of 30 paired seasons, but 2,667 unlocked the Berserker without buying it, up from 1,165.

Balanced took 27 titles and 86 top-ten positions in 2,400 entries, compared with 19 and 67. Training + attacks took no titles and six top-ten positions in 600 entries, compared with 11 and 103. Payment on the last visit took 24 titles, up from seven. These groups overlap. The limited seed count warrants caution when comparing titles.

## Reproduction

Barehand is the default. Replace the optional `--barehand` flag with `--armed` to run the equipped control.

```sh
bun run study:balance --competing --population=400 --12h --pilot --barehand | bun scripts/report-attack-budget.ts --pilot > docs/bank6-barehand.json
```
