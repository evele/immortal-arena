# Prioritizing the hated race

Historical trial before the [one-action exclusion after failed attacks](combats/targeting-random-uniform.md). The only combat change is the set of enemies eligible for the current action. Both variants use the same hit and damage bonuses, initiative and action limits.

## Full-health comparisons

The direct comparison replays the same battles with identical sides, equipment, levels and combat seeds. All warriors start at full HP, including fallen warriors. Simulating a second outcome never changes the ongoing season. The original 30 seasons of 100 lords use nearest-level opponent selection, two seeds, three arrival schedules and five care rotations. Every season had fewer draws on the same encounters after enabling hatred priority.

The last column uses 30 new seasons under the same starting conditions. Combat results now influence progression and later opponents. Those fresh pairings are also replayed at full HP. Percentages group by attacking lord level.

| Lord level | Original | Same fights with priority | New seasons with priority |
|---|---:|---:|---:|
| 01-10 | 0.08% | 0.08% | 0.08% |
| 11-20 | 0.08% | 0.08% | 0.09% |
| 21-30 | 0.17% | 0.14% | 0.14% |
| 31-40 | 0.32% | 0.19% | 0.14% |
| 41-50 | 2.19% | 0.98% | 1.08% |
| 51+ | 18.13% | 10.80% | 10.46% |
| All | 2.98% | 1.72% | 1.69% |
| Equal lord levels | 2.19% | 1.25% | 1.35% |
| Different lord levels | 3.34% | 1.94% | 1.85% |

See [counts and rates](hatred-draws.json). A replay uses the same random seed. The sequence of actions can change once a different warrior is targeted.

## Controlled 3 vs 3

Each cell gives the old and new draw rates for 50,000 paired battles. Each side uses the same progression pattern with independent draws of races and eligible weapon families, full gear for each personal level and balanced point allocation. The mixed levels are the lord level, the rounded midpoint between 1 and that level, and 1. In the final column the veteran uses the third newest class available, the intermediate warrior uses the second newest and the recruit uses the newest. The other columns use the newest class for each race.

| Lord level | All at lord level | All at midpoint | Mixed levels | Mixed classes and levels |
|---|---:|---:|---:|---:|
| 5 | 0.218% → 0.174% | 0.438% → 0.344% | 0.200% → 0.118% | 0.028% → 0.020% |
| 15 | 7.618% → 6.378% | 7.632% → 5.716% | 3.494% → 2.868% | 0.348% → 0.320% |
| 30 | 35.962% → 24.516% | 16.506% → 11.590% | 10.252% → 8.198% | 3.264% → 2.534% |
| 50 | 47.416% → 33.578% | 45.340% → 29.882% | 15.006% → 13.232% | 3.304% → 2.976% |

## Championships

30 seasons of 400 players per rule, using the same five [opponent selection profiles](rival-choice.md) and 17 investment plans. Each profile gets 80 entries per season. The balanced plan gets 80 and each specialist plan gets 20. Championship standings use accumulated lord XP under regular season rules. The full-health replays above have no effect on standings.

| Investment plan | Entries per rule | Titles before | Titles after | Top 10 before | Top 10 after |
|---|---:|---:|---:|---:|---:|
| army-attacks | 600 | 2 | 2 | 24 | 16 |
| attacks-army | 600 | 1 | 0 | 6 | 6 |
| balanced | 2400 | 21 | 20 | 139 | 110 |
| salary-attacks | 600 | 1 | 0 | 4 | 3 |
| training-attacks | 600 | 5 | 8 | 28 | 30 |

Plans with no titles in either run are omitted. See [all plans and profiles](hatred-championships.json). A specialist plan name lists its primary investment first and its secondary investment second.

| Rival selection | Titles before | Titles after | XP per attack before | XP per attack after | Mean rank before | Mean rank after |
|---|---:|---:|---:|---:|---:|---:|
| neutral | 0 | 1 | 468.51 | 468.86 | 221.74 | 223.83 |
| lower | 7 | 8 | 484.62 | 492.16 | 203.19 | 202.94 |
| higher | 0 | 0 | 463.42 | 456.95 | 239.78 | 244.68 |
| repeat | 13 | 11 | 521.95 | 532.33 | 176.96 | 176.5 |
| strategic | 10 | 10 | 551.96 | 576.13 | 160.81 | 154.54 |

The same starting assignments, arrival dates, investment plans, shopping policies, rival selection profiles and care policies were used for both runs. With only two underlying seeds, small changes in title counts may be noise.

## Running the current rule

Run from the repository root. The first command reports the five rival profiles. The second saves the full-health replay counts per season as `healthy`. Numeric keys give the upper end of each ten-level band. Sum draw and fight counts separately across seasons before dividing.

```sh
bun run study:balance --competing --population=400 --pilot --targeting | bun scripts/report-targeting.ts
bun run study:balance --competing --population=100 --pilot --healthy-replay > /tmp/healthy-seasons.json
```
