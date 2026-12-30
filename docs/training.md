# Training · first design proposal

Discussion draft for the next season simulation. The [first season study](season-study.md) used an automatic stat bonus. Keep that run as the control. Training is outside the current MVP 0 slice.

## A session

[Barehand training](barehand-training.md) uses current HP, base stats and permanent upgrades. Ignore weapon, armour and enchanted item bonuses automatically. Gear stays assigned and applies in PvP.

Under the [wound rules](daily-loop-and-recovery.md), warriors enter training with their current HP above zero and keep their final HP, including zero.

### Previous simulation control

1. The lord picks one available warrior and a trainer level. Show the trainer's stats and potential rewards before spending a session.
2. Spend one training credit on confirmation, even on a loss. PvP attacks, opponent locks and the lord's battle record remain unchanged.
3. Resolve an automatic seeded 1v1 using V2 initiative, hit, damage and defense. The trainer is neutral so hatred never applies. For the trial use the existing duel action limit with both sides set to the lord's level. Use full HP copies. This historical comparison tested both modes. Barehanded uses base stats and permanent allocations. Armed adds equipped bonuses after personal growth. Neither mode changes inventory. See the [opening comparison](first-item.md). The original equipment rule is unknown. This control leaves the owned warrior’s HP unchanged.
4. Award personal XP only to the selected warrior. Any gold goes to the lord. No lord XP. Record the result, multiplier and rewards in the log.

## Daily credits

Start with five shared sessions per reset. Each training point permanently increases the daily allowance by the number of warriors owned at investment, including wounded or fallen warriors but excluding vacant slots. Buying a warrior does not increase any previous grant. The simulator spends level-up points before shopping and applies the new allowance at the next daily reset.

Example: invest with one warrior (5 → 6), recruit two more (still 6), then invest with three warriors (6 → 9). Historical studies using daily recalculation are not current balance baselines.

## Trainer strength

Keep three numbers separate. Lord level unlocks classes, personal warrior level starts at 1 on purchase, and trainer level sets the challenge. A fresh Dwarf Berserker and a fresh Dwarf Slave have different starting stats.

Use one universal trainer ladder independent of class, equipment and personal warrior level. A new recruit may challenge trainer level 20 immediately. The trainer has no racial hatred. The simulation mirrors the trainee's race tag solely to suppress both hatred bonuses.

### Source evidence and first calibration

In the [win](examples/training-won-example.md), the first hit takes 4 HP leaving 9, implying 13 starting HP. Gruint acts six times and the trainer five, alternating. The [draw](examples/training-tie-example.md) implies 20 HP from 3 damage leaving 17. The trainer acts 41 times against Gruint's 21. In the [loss](examples/training-loss-example.md) Gruint never lands a hit. None of these logs identifies trainer level or base stats. The ×1 payout does not establish a level.

Trial values in HP, Damage, Defense, Accuracy, Agility, Speed order are (13, 4, 3, 3, 3, 2) at level 1, (16, 4, 3, 4, 3, 3) at level 2 and (20, 4, 4, 4, 4, 3) at level 3. These levels are hypotheses. Compare linear and logarithmic growth from level 3 with a shared anchor at 50.

Run `bun run analyze:training`. Seeds 6001–7000, full health, no equipment or training, V2 combat rules for both stat sets. Each cell counts wins in 1,000 attempts at level 1.

| Class | Source stats | V2 stats |
|---|---:|---:|
| Elf Slave | 981 | 981 |
| Scrawny Goblin | 940 | 940 |
| Human Wretch | 993 | 986 |
| Wretched Orc | 892 | 907 |
| Dwarf Slave | 638 | 964 |

Both Human Assassin templates won all 1,000 attempts against trainer 20 on each curve. This check alone cannot distinguish the curves.

## Personal progression

Use twenty equal-level training victories per personal level as the pacing reference. Keep overflow. Each level grants one manually assigned point. Each point adds 4 HP or 1 to the chosen non-HP attribute. Add equipment bonuses last. The exact increments are based on player recollection. The [guide](iceman-newbie-guide.md#warrior-advice) recommends HP but gives no increment. Compare concentrated Speed, Damage, Accuracy and HP investments against a balanced allocation. This replaces the old automatic bonus in the experiment. Evaluate both sources together before setting the final rates.

## Reward trial

On a training draw, the warrior earns half the XP of a win, rounded down. The lord receives no gold or XP.

Target 20 equal-level training wins per personal level. Both sources feed the same personal XP total. The following numbers are a proposal to reuse the lord thresholds and test shared PvP rewards. L is personal warrior level and T is trainer level.

```text
XP needed from L to L + 1 = 300 × L
Cumulative XP to reach L + 1 = 150 × L × (L + 1)
trainingWinXP = min(15 × T, 150 × L)
trainingDrawXP = floor(trainingWinXP / 2)
trainingLossXP = 0
```

On a PvP win or draw, surviving attackers split a separate pool equal to the XP awarded to the attacking lord. A draw uses half the victory rate before rounding. Fallen warriors and defenders receive no XP. At equal lord levels the pool is 30 × L for a victory and 15 × L for a draw. With N survivors each gets 30 × L / N, so a full personal level takes about 10 × N comparable wins if N stays constant. Training gives no lord XP.

An equal-level win by a level 50 lord grants the lord 1,500 XP. Three survivors earn 500 XP each. A fresh recruit starting at zero would reach level 2 with 200 of 600 XP toward level 3. As the sole survivor the recruit would earn 1,500 XP and reach level 3 with 600 of 900 toward level 4, assuming uncapped PvP gains.

The provisional training ceiling prevents a single session from granting multiple levels. Rotate indivisible XP remainders among survivors using cumulative warrior PvP awards. The [season trial](progression-study.md) tracks personal XP separately from the original control.

## Evidence and questions

- The [newbie guide](iceman-newbie-guide.md#lord-stats) defines the approved rule: count warriors at investment.
- The [level 1 snapshot](examples/source-guild-snapshot.md) lists five daily sessions. A [win](examples/training-won-example.md) shows ×1, 19 XP and 4 gold. A [draw](examples/training-tie-example.md) and a [loss](examples/training-loss-example.md) show no reward values. The player recalls XP on draws.

### Experimental gold from training

`bun run study:activity --training-gold > docs/training-gold-results.json` compares no income with `round(0.20 × personal XP awarded)` credited immediately to the lord on wins only. This fits the single example but is not an established formula. The default stays at zero. [Six seasons](training-gold-results.json): seeds 1001–1003, 100 day-one lords, 750 gold, rotation 0, armed training, up to three visits, full care at 4 HP/gold and free recovery every 15 minutes.

At 20%, a win paid 136.96 gold on average. In 98.34% of wins the payout covered a hypothetical full revival of the same warrior at pre-training max HP. Actual training defeats had an average revival quote of 20.85, not necessarily paid. Per lord over 90 days, mean training income was 272,656 versus 37,107 actually spent on training wounds including partial damage. Balanced won all three paid seasons; attack specialists won all three controls. Test lower rates before adopting one.

### Adaptive trainer and revival caps

`bun run study:activity --caps > docs/training-caps.json` repeats the same setup for [15 seasons](training-caps.json), using an adaptive trainer in every world. Move down one level (minimum 1) on a loss, draw or win with at most 25% max HP left. Move up one immediately on a win above 75% unless the trainer missed at least twice and more than half its attempts. Otherwise stay. This miss threshold approximates luck; it does not adjust for agility.

Only wins pay `min(round(0.20 × XP), floor(cap × ceil(pre-fight max HP / 4)))`. The cap applies per victory. Net below is mean season training income minus paid treatments attributed to training wounds, excluding salary and PvP. Positive counts lord-seasons with strictly positive training net, out of 300 per setting.

| Cap | Mean net | Positive | Balanced titles | Attack titles | Balanced top 10 / 30 |
|---|---:|---:|---:|---:|---:|
| 25% | −4,365 | 20 | 1 | 2 | 7 |
| 50% | +12,747 | 297 | 3 | 0 | 19 |
| 75% | +31,519 | 300 | 3 | 0 | 21 |
| 100% | +50,573 | 300 | 3 | 0 | 21 |
| None | +258,938 | 300 | 3 | 0 | 14 |

The 50% cap keeps mean gross training rewards (33,818) below PvP income (118,391), but almost everyone profits. Test between 25% and 50% if training should break even only with careful play. No cap is approved.

### Doubling the restoration price

`bun run study:activity --restore > docs/restore-prices.json` runs [three matched sets of three seasons](restore-prices.json) with the adaptive trainer, 750 starting gold, full treatment, 15-minute recovery and up to three visits. The control reproduces the 50% rows above. The higher price charges `ceil(missing HP / 2)` for all wounds. The linked cap uses half the new full revival cost; the fixed cap uses half the old quote, including its original rounding. Both still pay at most 20% of XP rounded to nearest gold, on wins only.

| Price per 100 HP | Max prize at 100 HP | Mean training income less training care | Mean PvP care | Mean net income | Berserker buyers / 300 | XP champions |
|---|---:|---:|---:|---:|---:|---|
| 25 | 12 | +12,747 | 39,084 | 115,789 | 8 | 3 balanced |
| 50 | 25 | +21,173 | 62,823 | 94,083 | 0 | 2 balanced, 1 training |
| 50 | 12 | −6,645 | 53,856 | 73,455 | 0 | 3 attacks |

Net income includes salary and PvP and training rewards less all paid treatments, before shopping. The linked cap increased training specialists' top-ten finishes from 3 to 18 out of 30 despite higher bills. The fixed cap left only 15 of 300 entries with positive training income after care. These results cover three seeds with day-one arrivals and one shopping rotation, not a final price decision.

### XP-only rewards at 2 HP per gold

Design target: balanced should lead the XP standings. Track titles, top-ten representation and mean rank separately. `bun run study:activity --xp-only > docs/training-xp-only.json` pays `round(personal XP × rate)` on training wins, with no revival cap. The [18 pilot seasons](training-xp-only.json) use the same adaptive trainer, 750 gold, three visits, full treatment, 15-minute resets and seeds 1001–1003 as above.

| XP rate | Balanced titles / 3 | Balanced top 10 / 30 | Balanced mean rank |
|---|---:|---:|---:|
| 2% | 0 | 0 | 62.8 |
| 3% | 0 | 0 | 58.5 |
| 4% | 0 | 0 | 58.0 |
| 5% | 0 | 0 | 56.3 |
| 10% | 0 | 1 | 51.6 |
| 20% | 3 | 9 | 31.1 |

At 20%, training specialists held the other 21 top-ten places and averaged rank 14.5. Across all plans 76.4% of winning sessions paid at least the same warrior's full revival quote. No Berserker purchases in any pilot. This is a diagnostic, not a selected rate.
- Verify how warrior points worked.
