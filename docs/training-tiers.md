# Personal level and training rewards

> Historical results with superseded progression assumptions. The current scripts use [revised point allocation](warrior-catchup.md#point-allocation). See the [updated season comparison](equipment-trade.md) for current results.

The design goal is to let a lord reach warrior level 100 without specializing in training. This experiment also tests spending zero lord points on training. All lords still use the five daily base sessions.

The [previous trial](progression-study.md) gave every plan at least one training investment per eight upgrades. It also moved all sessions to the most expensive purchase. A Dwarf Berserker automatically became the new target.

## Trial

Keep the shared PvP pool and cumulative warrior XP thresholds. Only the current personal level selects the training rate. T is trainer level. A win awards at most half the XP required to complete the current level. Draws grant half the win reward rounded down.

| Personal level | XP per training win before cap | Same-level wins per level |
|---|---:|---:|
| 1–49 | 15 × T | 20 |
| 50–74 | 12 × T | 25 |
| 75+ | 10 × T | 30 |

With training alone at equal levels, reaching 100 from level 1 costs 49 × 20 + 25 × 25 + 25 × 30 = 2,355 victories, up from 1,980. Higher trainers and PvP can shorten this.

Use the same five seeds, three arrival schedules, 90 days, 100 lords and balanced stat growth. Each variant has 300 lords per plan. Count lords by their highest personal level on the final roster. Warriors replaced before day 90 are excluded.

- **tiers** keeps moving sessions to the most expensive warrior.
- **keep** retains the most expensive warrior at the first daily training phase with lord level 30 or higher. The lord keeps training this warrior through later purchases.
- **zero** uses the same retention rule. Only the balanced plan redirects its training points to salary. The other four plans compete in that world with their usual upgrades.

Reproduce the [results](training-tiers.json) with Bun.

```sh
for seed in 1001 1002 1003 1004 1005; do bun scripts/study-tiers.ts "$seed"; done | bun scripts/report-tiers.ts > docs/training-tiers.json
```

## Results

Each cell counts lords with a warrior at level 100 or higher on day 90, out of 300 per plan.

| Plan | tiers | keep | zero |
|---|---:|---:|---:|
| Attacks | 0 | 0 | 0 |
| Salary | 0 | 0 | 0 |
| Army | 0 | 0 | 1 |
| Training | 26 | 87 | 88 |
| Balanced | 0 | 0 | 0 |

The previous flat-rate focus trial counted 52 warriors at 100+, including 49 in the training plan. All 26 top warriors at 100+ in tiers were Berserkers. Keeping a veteran changed which classes reached 100. None of the 87 in keep were Berserkers.

Only the balanced row in zero spent no training points. Its median highest warrior level was 27 and its maximum was 34. Under keep, the same plan with one training investment per eight upgrades had a median of 70 and a maximum of 86. PvP contributed 36.94% and 8.49% respectively of aggregate XP on each lord's highest-level final warrior, taking the first on ties. The maximum for the zero-point group was below the first rate change. The first 49 levels and the daily session formula deserve separate tests before adopting the tiers.

The single army success in zero still involved training points. The variant changes opponents and random battle sequences for everyone, so differences in other plans cannot be attributed to an individual choice to skip training.
