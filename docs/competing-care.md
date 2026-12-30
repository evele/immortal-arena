# Competing healing strategies at 2 HP per gold

Full care won 50 of 90 seasons but finished below rank 90 in 314 of 1,800 entries. Paying only on the last visit earned the most XP on average and reached the top ten just as often as full care. Waiting for free recovery had the best mean rank, despite losing 112 attacks per lord to the carryover cap.

| Payment strategy | Titles | Mean rank | Top 10 | Rank 91–100 | Mean XP | Healing gold | Expired attacks |
|---|---:|---:|---:|---:|---:|---:|---:|
| Full before training and PvP | 50 | 52.04 | 302 | 314 | 139,078 | 62,338 | 6.68 |
| Revive in training, full before PvP | 2 | 62.20 | 74 | 321 | 115,166 | 44,561 | 4.02 |
| Revive fallen only | 5 | 60.27 | 38 | 241 | 118,328 | 39,142 | 2.53 |
| Full on the last visit only | 24 | 39.92 | 306 | 24 | 157,872 | 36,030 | 7.91 |
| Free recovery only | 9 | 38.00 | 180 | 0 | 151,077 | 0 | 111.80 |

Each row covers 1,800 entries. Titles and rank bands are counts. XP, healing costs and expired attacks are season means per lord.

Last-visit payment beat full care on final XP for 1,143 of 1,800 matched starts (63.5%). Against waiting it was nearly even, 904 to 896. Last-visit players paid on their only visit on days with a single login.

The development plan mattered. With full care, training + attacks took 10 titles from 90 entries (11.11%) and balanced took 27 from 360 (7.50%). Balanced with last-visit payment made the top ten in 49.44% of entries versus 13.06% with full care.

No lord unlocked the Dwarf Berserker across 9,000 entries. The highest level was 49. Keep the tariff provisional and investigate the time to level 55 before adjusting the purchase price.

## Study design

Use the [same 18 scenarios and payment rules](healing-balance.md) at 2 HP per gold, 15-minute global recovery, up to three daily visits, random recruitment and 20% training gold. Simulate all five policies together, 20 lords each. Each policy gets four balanced lords and one lord per other plan in every season.

Shuffle IDs within each plan with a separate simulation-only random stream, then rotate the assignments five times. Each of the 1,800 starting positions experiences every policy once with the same starter, plan, arrival, login schedule and shopping policy. The 90 seasons reuse six seeds. Rival policies rotate too, and battles and purchases can diverge. Paired XP counts compare final scores across rotations. They do not measure direct duels.

[Results by policy and plan](competing-care.json) include shared XP ranks, training and PvP income, bills by damage source, unused training, expired attacks, end-of-season attack balances and Berserker purchases.

```sh
bun run study:balance --curve=fixed --competing | bun scripts/report-competing.ts > docs/competing-care.json
```
