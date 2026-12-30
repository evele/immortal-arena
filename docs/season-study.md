# Season experiment · 90 days

> Historical results with superseded progression assumptions. The current scripts use [revised point allocation](warrior-catchup.md#point-allocation). See the [updated season comparison](equipment-trade.md) for current results.

The question is whether an active lord can unlock and afford Dwarf Berserker before the season ends. These are simulation assumptions. Only the [V2 combat rules](stats-and-formulas.md), initial five attacks and −10/+15 opponent window are settled here. There is no level cap.

## Test setup

- Five seeded worlds per schedule and purchase policy (1001–1005). Each has 100 daily players. Either all join on day 1, or 50 join on day 1 followed by 10 or 5 per day through day 6 or 11. Everyone stops on calendar day 90. Level at 30 days measures account age. The final level measures calendar time.
- Each world contains 20 players per investment plan with four starters per race in each plan. Each level grants one point. Priorities repeat every eight purchases. A adds one daily attack, S adds 50 gold per day, W adds one slot, T adds one daily session per owned warrior. This historical study charged two points per attack beyond 25. Unspent points wait for the next level.
- One daily refresh. Each lord spends available attacks against distinct eligible opponents, selecting the closest level first with random tie breaks. Recheck after each attack. Unspent attacks accumulate up to four daily allowances. No bot opponents.
- Victory grants 30 × attacker level XP multiplied by difficulty. Draw grants half, defeat and defense grant zero. Round XP to nearest integer and award half of it in gold rounded down. This historical trial interpolated the multipliers linearly between −10 (0.25), −5 (0.5), 0 (1), +5 (1.5), +10 (2) and +15 (2.5). Current simulations use the [50% penalty cap](economy-and-rewards.md#working-rule). No army strength term. Cumulative XP to leave level L is 150 × L × (L + 1).
- Each lord starts with 720 gold and buys a starter. Salary starts at 50 from the next day. At daily refresh and level-up, try the latest class per slot's race at full V2 price. New slots cycle through the races. Replacements discard training and give no refund. At 55, reserve gold for the 16,800 purchase, replacing the cheapest warrior if full. Purchase is mandatory when affordable. Days remaining exclude the purchase day.
- Training is a proxy. Distribute five base sessions plus purchased sessions across warriors. Each ten sessions grant 1% to each base stat rounded to the nearest integer, capped at 25%. No simulated trainer fights, warrior XP or equipment. Full HP for every battle. No healing fees or upkeep.
- Batch battles skip empty ticks and log generation. Seeded comparisons against the detailed V2 engine cover 300 cases in `tests/season.test.ts`.

## Strategy comparison

Each column covers 15 worlds, 300 lords per plan. Each policy applies to the entire world, so opponents change their buying order too. The two policies give similar overall results but different incentives for army expansion.

| Focus | Priorities | Mean final level, upgrades first | Bought, upgrades first | Mean final level, slots first | Bought, slots first |
|---|---|---:|---:|---:|---:|
| Attacks | AAASAAWT | 52.1 | 58.0% | 48.7 | 45.3% |
| Salary | SASWSATA | 67.8 | 94.0% | 64.4 | 86.7% |
| Army | WASAWATA | 43.3 | 14.7% | 63.5 | 73.3% |
| Training | TATWSATA | 51.0 | 51.3% | 45.3 | 37.3% |
| Balanced | ASAWATAS | 67.1 | 94.3% | 63.0 | 83.3% |

With upgrades first, 941 of 1,500 unlocked and 937 bought, averaging 9.3 full days remaining. With slots first, 980 unlocked and 978 bought with 9.2 days remaining. The army plan averaged 8.1 versus 15.0 warriors respectively. Large armies and excess gold need separate checks before settling slot and salary prices. Salary-focused lords ended with a mean balance of roughly 150,076 gold under the first policy. Equipment and other future expenses could change this.

## Reproduction

```sh
bun run simulate:season -- 5 10 1001 > /tmp/upgrade.jsonl
bun run simulate:season -- 5 10 1001 --slots-first > /tmp/slots.jsonl
bun run simulate:season -- 5 10 1001 --catch-up > /tmp/catch-up.jsonl
cat /tmp/upgrade.jsonl /tmp/slots.jsonl /tmp/catch-up.jsonl | bun run report:season
bun test tests
```

Arguments are runs per schedule, same-level wins per additional level after the first 300 XP, and starting seed. The catch-up experiment skips simultaneous entry because there are no missed days.

## Late arrivals

With upgrades first, the catch-up variant gives five additional attacks per missed day, released five at a time from the day of entry. The same opponent restrictions and storage limits apply. No free gold, levels or XP. Both variations use five seeds per staggered schedule.

| Join day | Lords | Mean level at age 30, base → catch-up | Mean level at close, base → catch-up | Purchases, base → catch-up |
|---|---:|---:|---:|---:|
| 1 of 6 | 250 | 11.32 → 11.47 | 62.32 → 62.20 | 184 → 181 |
| 6 of 6 | 50 | 9.82 → 11.08 | 39.88 → 44.26 | 17 → 22 |
| 1 of 11 | 250 | 11.27 → 11.72 | 62.83 → 63.31 | 193 → 190 |
| 11 of 11 | 25 | 8.96 → 11.40 | 28.08 → 34.76 | 2 → 5 |

The catch-up effect looks promising for early progress. The last cohort contains only five players per world, and a shared opponent pool makes observations dependent. The estimates do not establish that a particular bonus is optimal. Next, isolate when players run out of competitive opponents. Track their win rates and army sizes by week before changing the XP curve.
