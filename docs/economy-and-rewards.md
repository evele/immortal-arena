# PvP gold and purchasing power

New lords start with **750 gold** before the first warrior purchase. The [Apothecary study](apothecary.md) compares this opening with the previous 720 gold. New season simulations use 750.

> Historical results with superseded progression assumptions. The current scripts use [revised point allocation](warrior-catchup.md#point-allocation). See the [updated season comparison](equipment-trade.md) for current results.

The [beginner guide](beginners-guide.md#battling) explicitly describes a victory prize of half the XP earned. The original rounding and draw rule are unclear. The [training win](examples/training-won-example.md) is a separate reward and does not establish PvP payouts.

## Working rule

- Award the attacking lord 30 × lord level × difficulty XP on victory, 15 × lord level × difficulty on a draw and zero on defeat. Round XP to the nearest integer. Defense pays zero.
- On a PvP win or draw, surviving attackers split a separate pool equal to the XP awarded to the attacking lord. A draw uses half the victory rate before rounding. Fallen warriors and defenders receive no XP. For example, an equal-level draw at level 20 gives the lord 300 XP and 150 gold. Three surviving attackers gain 100 XP each. Rotate indivisible XP remainders using cumulative warrior PvP awards.
- Compute gold once from that lord XP, before warrior sharing. Round down per battle. A level 1 victory against an equal lord pays 30 XP and 15 gold. A draw pays 15 XP and 7 gold.
- Difficulty uses defender level minus attacker level. Apply 10 percentage points per level with a maximum penalty of 50%. Gaps from −10 through −5 all pay half the base XP. A level 40 victory against levels 30–35 pays 600 XP and 300 gold. At level 40 a victory against level 45 pays 1,800 XP and 900 gold regardless of survivors.

## Experiment

Compare 40%, 50% and 60% of awarded XP. Each rate uses seeds 1001–1003 across all three [arrival schedules](season-study.md), 100 lords per world and 90 calendar days. Start with 720 gold, buy a starter, then pay 50 gold per daily reset plus 50 per salary point. Spend attacks against the closest available levels. Upgrade existing warriors before filling slots. Use the [concentrated training control](progression-study.md) with balanced stats, a flat 20-win reference and barehanded sessions.

Day 4 and 30 balances are end-of-day by account age. Final balances use calendar day 90. Warrior spending includes the starter and all replacements. No resale, gear purchases, healing expenses or training income. Market comparisons measure cash on hand alone. They ignore personal level restrictions and the effects of using items.

Reproduce [the results](gold-results.json) locally.

```sh
{
  for percent in 40 50 60; do
    for seed in 1001 1002 1003; do bun run study:gold "$seed" "$percent"; done
  done
} | bun run report:gold > docs/gold-results.json
```

## Results and interpretation

| Gold per XP | Median gold day 4 | Can afford Hammer + Cloth Vest day 4 | Median gold day 30 | Mean final lord level | Bought Berserker | Median gold day 90 |
|---|---:|---:|---:|---:|---:|---:|
| 40% | 348 | 29.78% | 2,121 | 54.93 | 56.22% | 17,985 |
| 50% | 381 | 50.22% | 2,362 | 56.31 | 62.22% | 69,873.5 |
| 60% | 402 | 70.22% | 3,144.5 | 56.11 | 61.67% | 91,610 |

All 900 active lords per rate could afford the 168-gold Hammer by the end of day 4. At 50%, 452 had enough for the 378-gold pair. In the [saved attack scenario](first-item.md), Human starters had 150 gold on day 4. The live attack results depend on daily activity and available opponents.

At 50%, 49.56% had the 71,485 gold price of Mithril Plate and Mjollir left on day 90. Median balances ranged from 8,060 for the army plan to 171,805 for salary. The 60% run raises cash balances without a clear improvement in Berserker access over 50%. Three seeds per schedule give limited precision.

Retain 50% as the working baseline. Test actual spending on gear versus buying a stronger warrior next. Measure the consequences for early wins, veteran retention and cash by plan before revising salary or opening gold.
