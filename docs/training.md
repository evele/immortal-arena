# Training · first design proposal

Discussion draft for the next season simulation. The [first season study](season-study.md) used an automatic stat bonus. Keep that run as the control. Training is outside the current MVP 0 slice.

## A session

Under the [wound rules](daily-loop-and-recovery.md), warriors enter training with their current HP above zero and keep their final HP, including zero.

### Previous simulation control

1. The lord picks one available warrior and a trainer level. Show the trainer's stats and potential rewards before spending a session.
2. Spend one training credit on confirmation, even on a loss. PvP attacks, opponent locks and the lord's battle record remain unchanged.
3. Resolve an automatic seeded 1v1 using V2 initiative, hit, damage and defense. The trainer is neutral so hatred never applies. For the trial use the existing duel action limit with both sides set to the lord's level. Use full HP copies. Keep both training modes open. Barehanded uses base stats and permanent allocations. Armed adds equipped bonuses after personal growth. Neither mode changes inventory. See the [opening comparison](first-item.md). The original equipment rule is unknown. This control leaves the owned warrior’s HP unchanged.
4. Award personal XP only to the selected warrior. Any gold goes to the lord. No lord XP. Record the result, multiplier and rewards in the log.

## Daily credits

Test five shared sessions per reset plus one per owned warrior per point invested in training. Recalculate at reset using the roster then owned. Cap the available balance at four allowances. No changes to today's credits when buying or replacing warriors. Allow concentration on one warrior and compare against spreading sessions across the roster.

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

Target 20 equal-level training wins per personal level. Both sources feed the same personal XP total. The following numbers are a proposal to reuse the lord thresholds and test shared PvP rewards. L is personal warrior level and T is trainer level.

```text
XP needed from L to L + 1 = 300 × L
Cumulative XP to reach L + 1 = 150 × L × (L + 1)
trainingWinXP = min(15 × T, 150 × L)
trainingDrawXP = floor(trainingWinXP / 2)
trainingLossXP = 0
```

On an attacking victory, the lord keeps the full XP award. A separate warrior pool equal to that award is divided equally among surviving attackers. Fallen warriors receive zero. At matching lord, opponent, warrior and trainer levels the pool is 30 × L, twice the training award. With N survivors each gets 30 × L / N, so a full personal level takes about 10 × N comparable wins if N stays constant. Training gives no lord XP.

An equal-level win by a level 50 lord grants the lord 1,500 XP. Three survivors earn 500 XP each. A fresh recruit starting at zero would reach level 2 with 200 of 600 XP toward level 3. As the sole survivor the recruit would earn 1,500 XP and reach level 3 with 600 of 900 toward level 4, assuming uncapped PvP gains.

The provisional training ceiling prevents a single session from granting multiple levels. PvP catch-up limits, indivisible XP remainders and survivor rewards on draws remain open. The [season trial](progression-study.md) tracks personal XP separately from the original control.

## Evidence and questions

- The [newbie guide](iceman-newbie-guide.md#lord-stats) mentions training gains based on roster size at investment. Daily recalculation is a proposed change.
- The [level 1 snapshot](examples/source-guild-snapshot.md) lists five daily sessions. A [win](examples/training-won-example.md) shows ×1, 19 XP and 4 gold. A [draw](examples/training-tie-example.md) and a [loss](examples/training-loss-example.md) show no reward values. The player recalls XP on draws.
- Verify how warrior points worked.
