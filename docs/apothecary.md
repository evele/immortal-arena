# Apothecary opening study

This is a pricing experiment for the [recovery rules](daily-loop-and-recovery.md). The manual MVP 0 recovery stays free. Run `bun run study:apothecary > docs/apothecary-results.json` to reproduce the [results](apothecary-results.json).

## Assumptions

- Charge **ceil((max HP − current HP) / HP per gold)** per warrior to restore full health. Try 1 gold per 4, 2 or 1 missing HP. No separate revival fee. These are candidate rates and rounding rules.
- Compare waiting, paying only at zero HP and trying to heal before every attack. Pay only if there is a living target. If short of gold, attack wounded if possible. All active lords use the same policy in each world.
- Each setting runs 200 opening sessions (seeds 1001–1200), with five players, one per starter race. Compare playing alone as a group, adding ten passive NPCs or adding ten attacking NPCs. NPCs have the same starter distribution. All lords start alive with one purchased warrior. Passive NPCs defend and recover on resets.
- Each active lord starts at a random minute from 0 to 59 and checks for a fight five times, five minutes apart with sub-minute jitter. Recovery happens globally every 15, 30 or 60 minutes. Each fight uses V2, preserves both HP totals and awards the attacker 15/7/0 gold for win/draw/loss. Targets are random living rivals, including NPCs, with repeats allowed.
- No salary, training, progression or further purchases during the session. A missed opportunity leaves the attack available for later. If both sides are unavailable, count the opportunity under missing targets first. This short window measures opening friction only.
- Results are per player across 1,000 player sessions per setting. Completed counts players using all five attacks. Human race means the 200 players who bought Human Wretch. NPC spending and attacks initiated by NPCs are excluded from player averages.

## Results with ten active NPCs and 750 starting gold

At 30-minute recovery, gold net is PvP earnings less treatment, excluding starting funds. Values are rounded after aggregation.

| Policy | HP per gold | Attacks | Earned | Spent | Net | Completed / 1,000 |
|---|---:|---:|---:|---:|---:|---:|
| Wait | — | 1.99 | 13.83 | 0 | 13.83 | 18 |
| Revive | 4 | 5.00 | 44.44 | 12.76 | 31.68 | 999 |
| Revive | 2 | 5.00 | 44.44 | 23.72 | 20.72 | 997 |
| Revive | 1 | 4.89 | 43.35 | 44.51 | −1.16 | 949 |
| Full | 4 | 5.00 | 48.73 | 15.27 | 33.46 | 1,000 |
| Full | 2 | 5.00 | 48.65 | 28.24 | 20.41 | 998 |
| Full | 1 | 4.86 | 47.14 | 52.35 | −5.21 | 932 |

At two HP per gold, compare waiting and paying only to revive.

| Minutes | Attacks waiting | Attacks paying | Spent paying | Completed paying / 1,000 |
|---|---:|---:|---:|---:|
| 15 | 2.81 | 5.00 | 17.76 | 1,000 |
| 30 | 1.99 | 5.00 | 23.72 | 997 |
| 60 | 1.39 | 4.99 | 28.93 | 994 |

With 30-minute recovery and revival at two HP per gold, 837 of 1,000 players completed all attacks without NPCs, 998 with passive NPCs and 997 with active NPCs. Mean healing spend was 23.50, 16.80 and 23.72 respectively. Active NPCs initiated an average of 3.58 fights against each player over the entire simulated window, including offline defense.

The Human Wretch costs 720. Under the same active NPC settings, raising starting gold from 720 to 750 increased mean attacks for its buyers from 2.74 to 4.985. At zero starting balance after purchase, a loss before earning gold forces a wait even with a cheap tariff.

## Next comparison

Try 750 gold and 15-minute recovery to make a short session playable. Keep both two and four HP per gold for longer trials. One HP per gold already consumes more than average PvP earnings at 30 minutes. Compare mixed player policies, training costs and larger armies before setting a permanent tariff. These worlds change everyone's behavior together, so the figures cannot establish the best response for one player.

See the [army healing study](army-healing.md) for costs at lord levels 50 and 55.
