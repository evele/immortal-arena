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

Use quadratic XP costs from level 1. Keep overflow. Each level grants one manually assigned point. Each point adds 4 HP or 1 to the chosen non-HP attribute. Add equipment bonuses last.

## Level 100 calibration

The current default costs **300 + 135(L−1) + (L−1)²** XP to advance from personal level L. Level 100 requires **1,003,134 cumulative XP**. Aim for approximately one per thousand recruits and below 1%, not a hard quota. Count each recruit once, including replacements. Also measure the smaller day-90 roster. Level 100 does not stop progression or grant a new ability.

Keeping the 300L term and varying the quadratic coefficient from 0 to 4 produced zero level-100 warriors in the screening season (seed 1001, rotation 0). Keeping the first 300 XP but changing the slope allowed a broader search. A slope of 125 with quadratic coefficient 1 yielded 58/39,381 (0.147%) over six seasons. Slope 135 yielded 62/59,381 (0.104%) across nine. The next seed, 1004, was held back for validation: 20/19,416 (0.103%).

Each seed has three 90-day seasons with 400 lords and rotating training styles. Use zero-floor gradual fatigue, shared credits, ordinary gear in PvP, barehand training and the same 17 investment plans. These are four populations replayed with different assignments, not twelve independent seeds.

| Seed | Recruits | Final warriors | Reached 100 by rotation | Lords with ≥1 per rotation |
|---|---:|---:|---|---|
| 1001 | 19,822 | 14,905 | 8 / 6 / 10 | 6 / 6 / 4 |
| 1002 | 19,701 | 14,749 | 9 / 8 / 3 | 8 / 6 / 3 |
| 1003 | 19,858 | 15,047 | 10 / 5 / 3 | 8 / 5 / 2 |
| 1004 | 19,416 | 14,529 | 10 / 6 / 4 | 6 / 6 / 4 |

All 82 remained on the final rosters. That is 0.104% of 78,797 recruits or 0.138% of 59,230 final warriors. Each season had 3–10 such warriors and 2–8 qualifying lords. Final median level 37, maximum 123. Specialist, balanced and efficient bots produced 61, 9 and 12 respectively, but won 0, 5 and 7 championships. The policy mix matters.

```bash
for seed in 1001 1002 1003 1004; do
  for rotation in 0 1 2; do
    bun scripts/tournament-rosters.ts --audit --seed=$seed --styles=$rotation
  done
done | bun scripts/report-training-styles.ts
```

The roster driver defaults to `--personal=135,1 --fatigue=gradual`. A coefficient pair means `300 + slope × (L−1) + quadratic × (L−1)²`. `--personal=quadratic` reproduces the earlier 300L + 6(L−1)² pilot. Named historical curves default to no fatigue, as do hard-limit trials. Other study scripts must opt into fatigue explicitly to compare with these figures.

## Personal curve pilot

[Lord 117 ledger](lord-117.html) · [season and training audit](tournaments.md#training-and-level-audit). The historical cost **per level** was linear; cumulative XP was quadratic. This pilot changes only the warrior threshold, including both PvP and training XP. Lord progression and credit rules stay the same.

Examples of curve shapes, not proposed XP amounts:

- [Pokémon, PokeAPI growth rates](https://github.com/PokeAPI/pokeapi/blob/master/data/v2/csv/growth_rates.csv): medium growth uses cumulative L³, hence 3L² + 3L + 1 per additional level.
- [Old School RuneScape, RuneLite XP implementation](https://github.com/runelite/runelite/blob/master/runelite-api/src/main/java/net/runelite/api/Experience.java): the exponential component doubles every seven levels. A much sharper late slowdown.
- [D&D 2024, Character Advancement](https://www.dndbeyond.com/sources/dnd/free-rules/creating-a-character): explicit milestones; e.g. 64,000 to 85,000 to 100,000 at levels 10, 11, 12. The increments need not even increase monotonically.

The `training-army` cycle `TWTATTWS` buys four training increases and two slots every eight points, plus one attack and one salary upgrade. As slots fill, training investments get larger. Lord 117 reached 79, spending 40 T, 19 W, 10 A, 9 S. The ten successive blocks of up to eight upgrades added 6, 14, 23, 31, 39, 47, 55, 63, 71 and 79 credits. With the base five, that is 433 per reset. The final upgrade occurred in the first window of day 89 and applied in the second. Day 90 was the only 866-credit day. The 400-lord median final allowance was 84; only lord 117 exceeded 400.

Each run checks 180 cash balances against salary, PvP, training, resale, all recruits including the starter, equipment and healing. It checks each grant against the preceding window's upgrades, credit conservation, and personal levels against an independent sum of incremental costs. One matched season per curve, seed 1001. The simulations can diverge after thresholds change; these are not fixed-XP projections.

| Cost from L to L+1 | Median final level | Warriors ≥100 | Max | Lord 117 credits/reset | Sessions used, all lords |
|---|---:|---:|---:|---:|---:|
| 300L | 19 | 64 / 4,851 | 358 | 433 | 2,772,777 |
| 300L + 6(L−1)² | 17 | 25 / 4,913 | 177 | 414 | 2,785,618 |
| 300L + 12 max(0,L−50)² | 19 | 46 / 4,852 | 194 | 433 | 2,769,542 |

This earlier pilot selected `quadratic` before the level-100 calibration. `linear` and `late` are historical controls. Neither change addresses the growth of shared credits directly.

```sh
bun scripts/tournament-rosters.ts --audit --personal=linear > /tmp/linear.json
bun scripts/tournament-rosters.ts --audit --personal=quadratic > /tmp/quadratic.json
bun scripts/tournament-rosters.ts --audit --personal=late > /tmp/late.json
cat /tmp/linear.json /tmp/quadratic.json /tmp/late.json | bun scripts/report-lord-117.ts > docs/lord-117.html
```

## Daily limit pilot

Shared training credits are confirmed. A personal limit is **not** enabled by default. Run `bun scripts/tournament-rosters.ts --audit --personal=quadratic --daily-limit=10`, substituting 20, 50 or 100, or omit the limit for the uncapped control. One 400-lord season per setting, seed 1001, quadratic personal XP. Both 12-hour resets share one daily limit. Every completed attempt counts regardless of outcome. A replacement gets its own allowance. No PvP effects. When a preferred warrior reaches the limit or cannot train, the bot tries other warriors by descending cost. Unspent credits remain subject to the usual six-grant bank.

| Limit/day | Recruits trained at least once | Credits expired | Median final level | Max | Final warriors ≥100 |
|---|---:|---:|---:|---:|---:|
| None | 34.53% | 1.67% | 17 | 177 | 25 |
| 10 | 99.23% | 25.63% | 24 | 48 | 0 |
| 20 | 94.69% | 6.96% | 25 | 54 | 0 |
| 50 | 81.54% | 0.05% | 23 | 75 | 0 |
| 100 | 69.42% | 0.05% | 20 | 95 | 0 |

Training coverage includes replaced warriors; final levels exclude them. Expiration excludes balances still banked at season end. The comparison mixes the cap with fallback behavior; a separate uncapped fallback control would isolate the effects. Compare diminishing returns after ten attempts before adopting a hard limit.

## Training fatigue pilot

Experiment only. Run two 90-day seasons per mode, seeds 1001 and 1002, 400 lords per season, same mixed care and targeting setup as the tournament audit. Shared credits, quadratic warrior progression, barehand, no hard cap. Count every resolved attempt per warrior across both resets. Neither healing nor a visit clears the counter. A new game day does. No direct PvP modifiers.

- Control: full stats and rewards.
- `rewards`: 100/75/50/25/10% XP in blocks of ten, staying at 10% after attempt 40. Floor the reduced XP and use the normal 20% win payout on that amount.
- `steps`: subtract ten percentage points from performance at attempts 11, 21, etc., with a 20% floor.
- `gradual20`: historical control, subtract one percentage point per attempt after the tenth, reaching 20% at attempt 90.

Physical modes scale damage, defense, accuracy, agility and speed for this fight only. Round to nearest integer, minimum one. HP and reward formulas stay unchanged. The bot still focuses one warrior per visit and adjusts the trainer based on combat outcomes. It does not deliberately switch to rested recruits. Season paths can diverge; two seeds are a pilot, not a balance guarantee.

| Mode | Attempts | Win % | Fallen % | Gross gold/lord | Net gold/lord | Recruits trained % | Median final level | Max | Final warriors ≥100 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Control | 5,543,086 | 97.93 | 1.95 | 205,477 | 107,256 | 34.57 | 17 | 177 | 42 |
| Rewards | 5,157,241 | 97.54 | 2.41 | 47,047 | −1,181 | 38.83 | 18 | 62 | 0 |
| Steps | 5,112,336 | 87.38 | 11.21 | 90,662 | 20,407 | 36.92 | 18 | 85 | 0 |
| Gradual | 5,129,243 | 87.73 | 10.85 | 95,246 | 22,532 | 37.14 | 18 | 80 | 0 |

Net subtracts payments attributed to training wounds. Coverage includes replaced recruits. The reward-only mean masks a net loss of 5,492 per lord in seed 1001 and a gain of 3,130 in seed 1002.

Isolated check: level-20 Elf Scout with balanced allocation, full HP, lord level 20, fixed trainer 10. Reinitialize each duel, seeds 1–10,000 per cell. Attempt number sets the penalty only; no accumulated wounds or upgrades. At 99% every stat here rounds back to its full value.

| Attempt | Steps win % | Gradual win % |
|---:|---:|---:|
| 10 | 74.37 | 74.37 |
| 11 | 47.58 | 74.37 |
| 15 | 47.58 | 59.37 |
| 20 | 47.58 | 47.58 |
| 21 | 12.62 | 45.29 |
| 30 | 12.62 | 12.62 |
| 40 | 3.19 | 3.19 |

```bash
for seed in 1001 1002; do
  bun scripts/tournament-rosters.ts --audit --personal=quadratic --seed=$seed
  for mode in rewards steps gradual20; do
    bun scripts/tournament-rosters.ts --audit --personal=quadratic --seed=$seed --fatigue=$mode
  done
done | bun scripts/report-training-fatigue.ts
```

## Zero floor and training styles

`--fatigue=gradual` uses a **0% floor**. Attempts 1–10 are at full performance, 11 at 99%, 30 at 80%, 109 at 1%. At 0% the warrior cannot train until the next game day. Never spend a credit on a blocked attempt. Both resets share a counter. Scale only non-HP training stats, rounding positive performance to nearest integer with a minimum of one.

Before each attempt skip exhausted warriors and those who cannot be revived this visit. Preserve unused credits in the shared bank. These bot policies are independent of investment plans. Break ties by the preferred veteran or most expensive warrior, then descending cost.

- Specialist: insist on the preferred warrior while eligible.
- Balanced: prefer the first candidate at 80% or above, otherwise the most rested.
- Efficient: always prefer highest next-attempt performance. The first ten attempts tie at 100%.

Two seeds, three mixed 90-day seasons each, 400 lords per season. Shuffle independently of season RNG, then rotate assignments so every lord tries each style once per seed. Each column covers 800 lord-seasons. Coverage includes replaced recruits. Levels are on final rosters. Net gold deducts healing attributable to training.

| Metric | Specialist | Balanced | Efficient |
|---|---:|---:|---:|
| Attempts | 5,229,196 | 5,860,927 | 5,847,319 |
| Recruits trained | 73.86% | 89.59% | 98.87% |
| Training wins | 92.70% | 97.14% | 96.80% |
| Training falls | 5.54% | 2.76% | 3.14% |
| Gross training gold per lord | 167,129 | 337,655 | 322,204 |
| Net training gold per lord | 99,790 | 255,089 | 251,229 |
| Median / max warrior level | 20 / 74 | 25 / 63 | 26 / 65 |
| PvP attack wins | 47.75% | 50.94% | 50.55% |
| Mean lord XP | 862,018 | 1,007,152 | 1,001,489 |
| Mean rank | 226.77 | 186.45 | 188.28 |
| Top 10 / titles | 2 / 0 | 33 / 5 | 25 / 1 |

Both rotating strategies beat specialist on mean rank in all six seasons. Each led the other in three seasons. No final warrior reached 100. The earlier pilot also differed in fallback and opponents, so this comparison does not isolate the floor.

```bash
for seed in 1001 1002; do
  for rotation in 0 1 2; do
    bun scripts/tournament-rosters.ts --audit --personal=quadratic --seed=$seed --fatigue=gradual --styles=$rotation
  done
done | bun scripts/report-training-styles.ts
```

## Reward trial

On a training draw, the warrior earns half the XP of a win, rounded down. The lord receives no gold or XP.

Both sources feed the same personal XP total. L is personal warrior level and T is trainer level.

```text
XP needed from L to L + 1 = 300 + 135 × (L − 1) + (L − 1)²
Cumulative XP to reach L + 1 = 300L + 135L(L−1)/2 + L(L−1)(2L−1)/6
trainingWinXP = min(15 × T, 150 × L)
trainingDrawXP = floor(trainingWinXP / 2)
trainingLossXP = 0
```

On a PvP win or draw, surviving attackers split a separate pool equal to the XP awarded to the attacking lord. A draw uses half the victory rate before rounding. Fallen warriors and defenders receive no XP. At equal lord levels the pool is 30 × lord level for a victory and 15 × lord level for a draw. Training gives no lord XP.

An equal-level win by a level 50 lord grants the lord 1,500 XP. Three survivors earn 500 XP each. A fresh recruit starting at zero reaches level 2 with 200 of 436 XP toward level 3. As the sole survivor the recruit earns 1,500 XP and reaches level 4 with 190 of 714 toward level 5.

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
