# When a fresh recruit overtakes an equipped veteran

## Point allocation

Lord points change daily resources and roster size. The [season simulator](../scripts/simulate-season.ts) repeats the following eight point assignments in a fixed order per plan. Each additional daily attack after 25 costs two attack points. The first stays reserved until the next attack allocation. These investment plans are separate from both shopping priorities and personal stat allocation.

| Plan | Attack points | Salary points | Slot points | Training points |
|---|---:|---:|---:|---:|
| Attacks | 5 | 1 | 1 | 1 |
| Salary | 1 | 5 | 1 | 1 |
| Army | 1 | 1 | 5 | 1 |
| Training | 1 | 1 | 1 | 5 |
| Balanced | 2 | 2 | 2 | 2 |

Each warrior gains one point per personal level after level 1. Each point adds 4 HP or 1 to any other chosen stat. Add equipment last. The prior equipment studies cycled HP, Damage, Defense, Accuracy, Agility, Speed for all warriors. At level 15 that allocates 3, 3, 2, 2, 2, 2. Four new plans alternate between two stats starting with the first named. All five choices are crossed for 25 veteran–recruit combinations per race. The veteran's 14 initial points follow the assigned plan from the start.

## Design

Use the [same class pairs and purchase rules](equipment-trade.md) at lord level 20 or 25 for Dwarf. Start both sides with the previous class at personal level 15, no inventory and the same cash. One keeps its veteran. The other spends the full replacement cost for a personal level 1 recruit. Shop immediately. With the lower budget the recruit has 400 left. The veteran has 6,730 to 8,170 depending on race. With 25,000 both can afford advanced gear once eligible.

Hold lord level fixed and add 50 salary per day. Each side trains its own warrior five or fifteen times per day, then shops with the remaining cash and salary. Five sessions are the base allowance. Fifteen could come from two training points and five owned warriors. No teammates participate. The trainer starts at 75% of the class unlock level rounded to the nearest integer for both sides, including the veteran. Historical trainer difficulty isn't simulated. Keep the 20-win XP reference. Duel checkpoints do not grant XP or gold. A real PvP season may fund upgrades sooner.

Each scenario and day includes five races × 25 plan pairs × 100 training histories × two attack directions = 25,000 duels. Each history uses the same seeds across strategies for comparison. Count a sustained lead from the first day the recruit wins at least 55% of all duels every day through day 15, with at least three days of observations. Draws count in the denominator. This is a reporting convention. A missing lead says nothing about day 16 or later.

## Results

| Starting gold per lord | Sessions per warrior per day | Training | First sustained lead | Recruit wins on day 15 |
|---|---:|---|---:|---:|
| Recruit price + 400 | 5 | Barehanded | None | 4.88% |
| Recruit price + 400 | 5 | Equipped | None | 4.82% |
| Recruit price + 400 | 15 | Barehanded | None | 6.62% |
| Recruit price + 400 | 15 | Equipped | None | 5.84% |
| 25,000 | 5 | Barehanded | None | 39.68% |
| 25,000 | 5 | Equipped | None | 49.82% |
| 25,000 | 15 | Barehanded | Day 7 | 66.25% |
| 25,000 | 15 | Equipped | Day 7 | 65.27% |

With 25,000 gold and 15 equipped sessions, two balanced warriors first show a sustained recruit lead on day 8. Across all builds the day 15 outcome is 65.27% recruit wins, 25.97% draws and 8.76% veteran wins. The recruit's mean level is 26.24 versus 28.56 for the veteran. Combat advantage and higher personal level are distinct.

| Recruit allocation against all five veteran allocations | Day 15 wins out of 5,000 | Win rate |
|---|---:|---:|
| Damage and Speed | 3,460 | 69.20% |
| Damage and Accuracy | 3,520 | 70.40% |
| Balanced | 3,242 | 64.84% |
| Agility and Speed | 3,068 | 61.36% |
| HP and Defense | 3,028 | 60.56% |

Under these conditions the sustained lead begins on day 4 for Goblin, 6 for both Dwarf and Orc. Human and Elf never meet the criterion in the window. The [daily results](catchup-results.json) also report day 15 by race and build in every scenario.

## Reproduce

```sh
{
  for sessions in 5 15; do
    bun run study:catchup "$sessions"
    bun run study:catchup "$sessions" --25000
  done
} | bun run report:catchup > docs/catchup-results.json
```

The optional `--fixed-veteran` flag withholds veteran training while retaining daily salary and shopping. It was not used above.
