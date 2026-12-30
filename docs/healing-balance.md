# Apothecary prices across 17 lord plans

[Results by treatment, plan and season](healing-balance.json) · [Random shopping baseline](balance-plans.md#random-warrior-purchases)

Keep **2 HP per gold** as a provisional control for plan diversity. Test progression to level 55 separately before changing the Berserker price. With full care only two lords unlocked it and one bought it. Even at 4 HP per gold only 70 unlocked it, of whom 64 bought it. The mean buyer reached the purchase on day 88.14.

## Results

Means per lord over 90 days except counts. The last column gives titles for the balanced plan out of 18 seasons. Expired counts attacks lost to the cap. Missed counts unused training sessions.

| Care | HP/gold | Lord XP | Training gold | PvP gold | Healing cost | Expired | Missed | Unlocks | Buyers | Balanced titles |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Full | 2 | 224,947 | 114,028 | 112,452 | 100,352 | 3.33 | 0.03 | 2 | 1 | 9 |
| Full | 3 | 230,796 | 137,517 | 115,373 | 79,207 | 2.3 | 0.00 | 35 | 30 | 18 |
| Full | 4 | 233,652 | 149,403 | 116,799 | 65,642 | 1.61 | 0.01 | 70 | 64 | 17 |
| Mixed | 2 | 227,334 | 51,646 | 113,644 | 76,035 | 5.27 | 0.00 | 7 | 4 | 13 |
| Mixed | 3 | 232,991 | 58,763 | 116,469 | 59,173 | 4.46 | 0.05 | 58 | 45 | 16 |
| Mixed | 4 | 240,574 | 63,670 | 120,258 | 49,410 | 3.29 | 0.00 | 111 | 87 | 18 |
| Revive | 2 | 144,889 | 38,785 | 72,427 | 41,923 | 4.56 | 0.00 | 0 | 0 | 13 |
| Revive | 4 | 152,009 | 45,091 | 75,984 | 25,898 | 2.9 | 0.00 | 0 | 0 | 17 |
| Saver | 2 | 140,135 | 49,278 | 70,049 | 31,618 | 4.72 | 0.01 | 0 | 0 | 18 |
| Saver | 4 | 150,910 | 55,471 | 75,433 | 20,530 | 3.76 | 0.01 | 0 | 0 | 15 |
| Wait | — | 58,693 | 28,765 | 29,340 | 0 | 132.53 | 4.41 | 0 | 0 | 18 |

Full care at 4 HP per gold raised mean XP and buyer counts over full care at 2 in all 18 matched seasons. At 3, buyers increased in 13 seasons and balanced swept the titles. Training + slots still led mean rank at all three full-care prices (9.99, 14.51 and 17.30), placing 57.78%, 43.33% and 30% of entries in the top ten.

Mixed care at 4 had the most buyers, including 78 balanced lords out of 87 buyers. The balanced plan accounts for 20% of the population. At the same price, full care earned over twice as much training gold as mixed care. Training income is sensitive to whether wounded warriors train before healing.

Waiting cost 132.53 expired attacks per lord, plus 30.66 still banked. These lords cannot schedule a fresh visit at every recovery boundary. Test different policies competing in one population before inferring individual incentives.

## Study design

Each of eleven settings uses the same 18 starting populations of 100 lords over 90 days. Cross seeds 1001–1006 with simultaneous arrivals and batches of five or ten. Select one shopping rotation per pair with `(seed - 1001 + batch / 5) % 3`. Each arrival schedule sees each rotation twice. The 198 seasons reuse six seeds. Combat outcomes and later decisions can diverge after a policy change.

Keep 750 starting gold, the original 17 plans, random shopping, equipped adaptive training and credits based on warriors owned when the point is spent. Training wins pay 20% of earned XP in gold, rounded, with no cap tied to treatment prices. PvP wins and draws pay 50% of earned lord XP, rounded down. Keep the daily login schedule fixed across treatments, with up to three visits and five minutes between PvP opportunities. Everyone recovers fully at each global 15-minute boundary.

| Policy | Before training | Before attacking |
|---|---|---|
| Full | Heal any damage | Heal any damage |
| Mixed | Revive fallen only | Heal any damage |
| Revive | Revive fallen only | Revive fallen only |
| Saver | Full care on the last visit only | Full care on the last visit only |
| Wait | Free recovery only | Free recovery only |

Each paid treatment restores one warrior to full HP for `ceil(missing HP / HP per gold)` if affordable. A higher rate makes care cheaper. Wait runs once because it never pays. After the first nine settings, we added 3 HP per gold for full and mixed care. Only these policies produced Berserker buyers at the original prices. All lords in a season follow the same policy. This measures population outcomes. A player choosing a different policy from their rivals could see different results.

## Reading the results

- Counts cover 1,800 lord entries per setting. Each plan has 90 entries except balanced with 360. Compare titles per entry, mean XP rank and top-ten rates separately. Ties share rank.
- Purchase day averages only buyers. Unlocking the Dwarf Berserker requires lord level 55. Buying it costs 16,800 gold.
- Training and PvP bills follow the source of damage, including defense. Gold on hand also reflects salaries, equipment and recruitment.
- Missed training is the share of all allocated sessions left unused after retries. Expired attacks overflowed the four-day cap. Banked attacks remain at season end. A failed payment, an army with no survivors or a missing target can interrupt a visit without costing an action.

The 18 full-care baseline champions matched the earlier random shopping report by plan, purchase policy, arrival day and XP.

## Reproduction

```sh
bun run study:balance --healing | bun scripts/report-healing.ts > docs/healing-balance.json
```
