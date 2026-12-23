# Equipment and replacement study

> Historical results with superseded progression assumptions. The current scripts use [revised point allocation](warrior-catchup.md#point-allocation). See the [updated season comparison](equipment-trade.md) for current results.

This is the original control. For the next version with armour weaknesses and resale, see the [revised study](equipment-trade.md).

## At a new class unlock

The [duel results](replacement-results.json) compare two ways to spend the same new cash. Both lords already own the previous class. One keeps it at personal level 15 or 16. The other replaces it with a fresh recruit and pays the full price. Assume no prior inventory, no refund and no value for unspent cash in this single fight. Match races to remove hatred. Test lord level 20 for Human, Orc, Elf and Goblin, 25 for Dwarf. For each pairing use 1,000 seeds with both attack directions. The unequipped control ignores purchase costs.

For example, at lord level 20 each Human lord starts with a Man At Arms and 6,730 gold. The first keeps the level 15 warrior and spends 6,323 on Staff of Power and Ringmail Shirt. The second pays 6,330 to replace it with a level 1 Human Knight and spends 399 on Rusty Sword and Cloth Vest. The veteran wins 1,892 of those 2,000 duels and the remaining 108 are draws. The table pools five races, giving 10,000 duels per row. The replacement price varies by race. At 25,000 gold the level 1 recruit still cannot use advanced equipment.

| Budget per side | Personal level of veteran | Veteran wins | Draws | Recruit wins |
|---|---:|---:|---:|---:|
| No gear | 15 | 10 | 88 | 9,902 |
| No gear | 16 | 10 | 102 | 9,888 |
| Recruit price + 400 | 15 | 9,560 | 396 | 44 |
| Recruit price + 400 | 16 | 9,560 | 396 | 44 |
| 25,000 | 15 | 9,774 | 222 | 4 |
| 25,000 | 16 | 9,944 | 56 | 0 |

The level 16 enchantment only fits the higher budget after buying the weapon and armour. At the lower budget the veteran already has a major advantage. A new recruit may catch up through training or use the remaining cash on teammates. These duels only measure the immediate purchase.

## Season design

Use 90 days, three arrival schedules and seeds 1001–1003. Each world contains all three purchase policies. Rotate them over three runs so each lord ID, start day, race and investment plan tries every policy once per seed, schedule and training mode. Each comparison has 54 seasons, 900 lords per policy per mode. Rotations share starting conditions and are correlated. Keep the [gold study](economy-and-rewards.md) rules, including 720 starting gold, 50% PvP rewards, nearest-level opponents and the mandatory Berserker purchase when affordable. Keep the flat 20-win training reference. All combat uses V2 with personal stat gains before gear bonuses.

The first [reserve-first experiment](equipment-reserve-first.json) let gear compete with filling vacant slots. The veteran policy averaged 1.11 warriors barehanded and 1.10 armed. In the [main experiment](equipment-results.json), cover open slots before setting aside money for gear. If a new warrior costs too much, save for that purchase. Buying the Berserker still takes priority once unlocked.

| Policy | Cash set aside before replacing warriors | Protected warrior |
|---|---:|---|
| Recruits | 0% | None |
| Mixed | 40% | Most XP if personal level ≥16 |
| Veterans | 75% | Most XP if personal level ≥5 |

The reserve applies at each shopping visit. Unspent cash after warrior purchases can also buy gear. Train the protected warrior or, if none qualifies, the most expensive warrior. Training is either barehanded or includes the current gear bonuses. Equipment applies in PvP in both cases.

Reassign the lord's inventory on daily refresh and lord level-up, and when the reserved Berserker is purchased. Consider warriors in descending XP order. Shop for weapon, armour, then enchantment. Among eligible owned or affordable options take the highest sum of flat bonuses, breaking ties by lower price. A copy can fill only one slot. Keep unused items, with no resale or durability loss. This simple policy can accumulate redundant items and ignores synergies. The [87-item catalog](items-and-equipment.md#source-item-catalog) includes damage types, but no weakness multiplier is applied yet.

## Main results

PvP win rates count all attack attempts, including draws. Best is the mean of each lord's highest personal level at the end. The last column counts lords with at least one level 100 warrior in their final roster.

| Training | Shopping | Mean lord level | Mean roster | PvP wins | PvP draws | Bought Berserker | Best | 100+ of 900 |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Barehanded | Recruits | 68.58 | 9.90 | 55.47% | 8.92% | 91.44% | 74.38 | 268 |
| Barehanded | Mixed | 52.17 | 8.21 | 43.30% | 3.69% | 43.89% | 49.15 | 4 |
| Barehanded | Veterans | 47.34 | 7.61 | 40.57% | 3.18% | 35.78% | 38.34 | 0 |
| Armed | Recruits | 69.67 | 9.99 | 55.95% | 9.07% | 95.00% | 91.58 | 306 |
| Armed | Mixed | 51.92 | 8.10 | 43.16% | 3.21% | 45.22% | 72.13 | 135 |
| Armed | Veterans | 45.62 | 7.42 | 39.81% | 2.34% | 29.33% | 47.96 | 0 |

The investment plan determines where the lord spends level-up points. It is independent of how the lord spends gold. Each plan below includes 180 lords per purchasing policy, or 540 total per training mode. A success means the lord ended day 90 with at least one warrior at personal level 100 or higher.

| Priority for lord points | Successful lords with armed training | Rate |
|---|---:|---:|
| More warrior slots | 303 of 540 | 56.11% |
| More training sessions | 133 of 540 | 24.63% |
| Higher salary | 4 of 540 | 0.74% |
| Balanced | 1 of 540 | 0.19% |
| More attacks | 0 of 540 | 0% |

Armed training raised the count reaching 100 from 272 to 441 of 2,700. Of those 441, 303 prioritized army slots, 133 training, four salary and one balanced investment. All plans invest in training. More owned warriors increase the credit yield per training point. The armed recruitment group peaked at personal level 195.

The immediate duel advantage of advanced gear coexists with higher season wins for recruitment. Recruit-first lords still purchase equipment, averaging 277,804 gold spent on it in the armed run versus 141,815 for veteran-first. Veteran-first lords average only 0.13 replacements and may keep training a low-tier starter. The policies jointly change training target, upgrade timing and gear budget. This comparison cannot establish that replacing a specific veteran improves a lord's season.

Next isolate the training target. Keep one veteran equipped while redirecting training to a stronger recruit once it arrives. Compare against concentrating sessions on the protected warrior with unchanged shopping priorities. Evaluate resale separately given the 33–43 unused copies per lord in the armed trial.

## Reproduce

Run from the repository root. For the earlier reserve-first variant append `--reserve-first` to both season commands and write the summary to a separate file.

```sh
bun run study:replacement --legacy > docs/replacement-results.json
{
  for seed in 1001 1002 1003; do
    for batch in 0 10 5; do
      bun run study:equipment "$seed" "$batch" --legacy
      bun run study:equipment "$seed" "$batch" --legacy --armed
    done
  done
} | bun run report:equipment > docs/equipment-results.json
```
