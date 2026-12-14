# Current Unlock-Cohort Simulation

This run uses the original catalog. See [catalog balance v1](catalog-balance-v1.md) for the paired comparison.

## Configuration

- Model: `ACDFPIKMN`
- Defense: proportional, `K = 45`
- Damage band: `80%..120%`
- Hit base and step: `60`, `1`
- Defender evasion: `Agility * 2 + Speed * 0.2`
- Armor chip: disabled
- Seeds: `100` deterministic seeds per orientation

Each cohort contains classes unlocked at nearby lord levels. Every class fights every class in its cohort in both orientations. All fights in a cohort use the latest unlock level in that cohort as the shared lord level.

## Results

| Cohort / shared lord level | Elf | Dwarf | Orc | Human | Goblin |
|---|---:|---:|---:|---:|---:|
| `1/1/1/1/1` / `1` | 0.403 | 0.107 | 0.792 | 0.655 | 0.542 |
| `2/2/2/2/2` / `2` | 0.555 | 0.439 | 0.619 | 0.370 | 0.517 |
| `4/4/4/4/4` / `4` | 0.670 | 0.532 | 0.417 | 0.475 | 0.405 |
| `7/8/7/7/7` / `8` | 0.655 | 0.632 | 0.402 | 0.365 | 0.445 |
| `12/14/12/12/12` / `14` | 0.773 | 0.498 | 0.297 | 0.380 | 0.552 |
| `20/25/20/20/20` / `25` | 0.709 | 0.610 | 0.242 | 0.469 | 0.470 |
| `30/35/30/30/30` / `35` | 0.726 | 0.370 | 0.128 | 0.792 | 0.484 |
| `45/55/45/50/45` / `55` | 0.431 | 0.696 | 0.253 | 0.897 | 0.223 |

Global averages: Elf `0.615`, Human `0.550`, Dwarf `0.486`, Goblin `0.455`, Orc `0.394`. Global spread: `0.221`.

## Output

- `simulation-results/race-matchups-group-ACDFPIKMN-K45-hit-base-60-hit-step-1-damage-roll-0_8-1_2-agility-evasion-2-speed-evasion-0_2-100seeds.json`

## Reproduction

```text
bun run analyze:races -- --model ACDFPIKMN --defense-scale 45 --mode group --seeds 100 --summary-only --cohort-summary --original --write
```
