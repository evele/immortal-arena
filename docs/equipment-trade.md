# Resale, purchase choices and armour weaknesses

This experiment repeats the [original comparison](equipment-study.md) with the same three seeds, three arrival schedules, three shopping rotations, two training modes and 100 lords per world. All 54 simulated seasons last 90 days. Rotations reuse starting conditions. They are not independent estimates of real players.

Lord and warrior point allocation follows the [revised rules](warrior-catchup.md#point-allocation). The original comparison used different point distributions and growth. Differences across those studies cannot isolate the effect of trade or armour.

## Changes

- After assigning equipment to the whole roster, sell unused copies that at least one current warrior could equip. Keep items with no eligible wearer. Credit 65% of each copy's price rounded down separately. A Hammer costs 168 and returns 109 gold. Proceeds are available after the current visit.
- Use the best eligible owned item unless buying another improves the sum of flat stat bonuses by at least 20%. Keep the previous slot order, spending priorities and veteran protection rules. The 20% threshold is a simulated shopping preference. It does not restrict players.
- When the weapon's Bashing, Slashing or Piercing type matches the target armour's weakness, bypass 25% of that armour's Defense bonus before applying V2 mitigation. For example, 20 natural Defense plus 40 from armour yields 50 effective Defense on a match and 60 otherwise. Personal growth and other items keep their bonuses. The percentage is provisional. Neutral trainers have neither armour nor a typed weapon.
- The shopping algorithm still ranks gear by total bonuses. It does not inspect the next opponent. Season results combine these changes. The isolated duels use a fixed starting budget per side.

## Immediate replacement

Both sides start with the same veteran and gold. Keeping the veteran leaves the entire budget for equipment. Replacing it costs the full recruit price. The level 1 recruit cannot use advanced items even with gold left over. Neither side has prior inventory to sell.

The table covers personal level 15 veterans. Each row combines 2,000 duels per race across five races. The [full results](replacement-trade-results.json) also include personal level 16.

| Starting gold per lord | Veteran wins | Draws | Recruit wins | Total |
|---|---:|---:|---:|---:|
| Unequipped control, cost ignored | 2 | 66 | 9,932 | 10,000 |
| New class price plus 400 | 9,518 | 408 | 74 | 10,000 |
| 25,000 | 9,732 | 252 | 16 | 10,000 |

Human example at lord level 20 with 6,730 gold on each side:

| Choice | Warrior purchase | Equipped items | Gear cost | Unspent |
|---|---:|---|---:|---:|
| Keep level 15 Man At Arms | 0 | Staff of Power, Ringmail Shirt | 6,323 | 407 |
| Buy level 1 Human Knight | 6,330 | Rusty Sword, Cloth Vest | 399 | 1 |

Staff of Power deals Bashing damage and Cloth Vest is weak to Bashing. The veteran won 1,884 of 2,000 fights with weaknesses enabled. The remaining 116 were draws.

## Who reached personal level 100?

Each cell counts lords ending day 90 with at least one warrior at personal level 100 or higher. Each row has 540 lords per training mode, split evenly among the three shopping policies. Every investment plan spends at least some points on training. Increasing the roster also raises daily training credits for each point invested in training.

| Priority for lord level-up points | Barehanded training | Armed training |
|---|---:|---:|
| Extra warrior slots | 0/540 | 0/540 |
| Extra training sessions | 0/540 | 5/540 (0.93%) |
| Balanced | 5/540 (0.93%) | 159/540 (29.44%) |
| Salary | 0/540 | 0/540 |
| Extra attacks | 0/540 | 0/540 |
| All plans | 5/2,700 (0.19%) | 164/2,700 (6.07%) |

The [full report](equipment-trade-results.json) separates the investment plan from the shopping policy. Across 900 lords per shopping policy with armed training, recruit-first won 58.43% of attempted PvP attacks, mixed 46.96% and veteran-first 41.88%. Single duels measure immediate strength. Seasons also depend on shopping, daily credits and target selection.

With armed training, balanced lords averaged level 48.05 with 12.38 warriors, while training specialists averaged level 32.92 with 4.55 warriors. Training credits scale with both investment and roster size. These are simulated player strategies, with the same fixed order of point assignments for each plan.

## Trading costs

For the 2,700 lords using armed training, the mean number of unused items at the end was 0.16. Per lord, mean gross item spend was 132,944 gold, mean proceeds from 60.61 sales were 50,821 gold and mean net spend was 82,123 gold. Low remaining stock does not establish efficient spending.

## Reproduce

```sh
bun run study:replacement > docs/replacement-trade-results.json
{
  for seed in 1001 1002 1003; do
    for batch in 0 10 5; do
      bun run study:equipment "$seed" "$batch"
      bun run study:equipment "$seed" "$batch" --armed
    done
  done
} | bun run report:equipment > docs/equipment-trade-results.json
```
