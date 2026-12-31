# Tournament study · 2026-12-31

Historical runs below use `--personal=linear`. Current warrior progression uses [quadratic costs from level 1](training.md#personal-progression).

## Gold and finishing order

One lord pays once and enters the whole roster. The survivor ranks first, the last warrior eliminated ranks second, and so on, even if both belong to the same lord. Within a tick, action order determines elimination order. Pay each finishing position, then sum awards by owner. No XP, no lasting wounds. A bracket has its own pool. Skip fields with fewer than two lords.

Use the [WSOP Online MTT “top 15% paid” tables](https://wsoponline.com/nv/how-to-play-poker/mtt-tournament-payouts) as a first trial. Select the column by **warrior count**. The table uses bands, not a literal 15% cutoff; above 3,000 warriors it pays 550 places. The prize pool is `floor(4 × total fees / 5)`. Withhold the rest. Round down each prize and allocate remaining coins by largest fractional remainder, higher finish first for ties.

For example, 400 lords paying 100 each generate a 32,000 gold pool and withhold 8,000. If a lord places first and third on day 90, they collect 7,936. A paid finish need not cover an entire lord's fee.

| Day | Warriors | Places | 1st | 2nd | 3rd | Last paid |
|---:|---:|---:|---:|---:|---:|---:|
| 7 | 475 | 75 | 7,840 | 4,400 | 2,688 | 102 |
| 14 | 815 | 175 | 7,200 | 3,744 | 2,528 | 45 |
| 30 | 1,695 | 275 | 6,560 | 3,392 | 2,464 | 29 |
| 60 | 3,368 | 550 | 5,600 | 3,136 | 2,336 | 13 |
| 90 | 4,851 | 550 | 5,600 | 3,136 | 2,336 | 13 |

## Method

One 400-lord season, seed 1001, simultaneous starts, 17 investment plans, mixed rival and care policies, random shopping, barehand training. Replay end-of-day snapshots at full HP in normal gear. All enter; the 100 gold fee is illustrative. No affordability filter or feedback into progression. These are repeated combat draws on one population, not independent seasons.

Compare free targeting with protecting the same lord's warriors until only that lord remains. Filter eligible warriors before applying racial hatred and last-failure exclusion. Use V2 actions and initiative. The experimental stop is 350 actions per starting warrior across the field; an unresolved fight gets no ranking. All randomness is for off-chain studies only.

Compare open entry with lord levels 1–25, 26–50 and 51+. The respective lord counts are 400/0/0 on days 7 and 14, 310/90/0 on day 30, 51/282/67 on day 60 and 23/31/346 on day 90. Early open and bracket fields coincide. Each field uses 1,000 seeds per rule, `day × 1,000,000 + [0,999]`.

```sh
bun scripts/tournament-rosters.ts --personal=linear > /tmp/rosters.json
bun run study:tournaments /tmp/rosters.json 1000 > /tmp/tournaments.jsonl
bun scripts/report-tournaments.ts < /tmp/tournaments.jsonl
bun scripts/tournament-outlier.ts /tmp/rosters.json
bun scripts/study-extraordinary.ts
```

The optional argument after the replay count selects one day. Each output row includes totals by roster size, plan and race. `paid` at field level counts payout slots per replay; group `paid` counts positive awards across replays. `payees` and `multiple` count owners receiving at least one or at least two positive awards respectively, summed over replays. `friendly` excludes attacks after only one lord remains.

## Results

Owners paid and multiple awards are means per completed tournament. Champions counts distinct winning owners over 1,000 replays. Most wins is the leading owner's total. Omit duplicate 1–25 fields on days 7 and 14.

| Day | Field | Protect | Warriors | Paid | Owners paid | Multiple | Champions | Most wins | Unresolved |
|---:|:---|:---|---:|---:|---:|---:|---:|---:|---:|
| 7 | open | no | 475 | 75 | 73.4 | 1.6 | 72 | 89 | 0 |
| 7 | open | yes | 475 | 75 | 73.3 | 1.7 | 71 | 102 | 0 |
| 14 | open | no | 815 | 175 | 150.2 | 22.9 | 52 | 356 | 0 |
| 14 | open | yes | 815 | 175 | 150.1 | 23.1 | 51 | 406 | 0 |
| 30 | open | no | 1695 | 275 | 163.7 | 74.0 | 10 | 312 | 0 |
| 30 | open | yes | 1695 | 275 | 163.3 | 74.2 | 11 | 363 | 0 |
| 30 | 1-25 | no | 1181 | 225 | 155.8 | 54.1 | 46 | 188 | 0 |
| 30 | 1-25 | yes | 1181 | 225 | 155.4 | 54.4 | 47 | 217 | 0 |
| 30 | 26-50 | no | 514 | 100 | 63.6 | 27.6 | 15 | 344 | 0 |
| 30 | 26-50 | yes | 514 | 100 | 63.4 | 27.8 | 10 | 386 | 0 |
| 60 | open | no | 3368 | 550 | 234.3 | 144.5 | 5 | 965 | 0 |
| 60 | open | yes | 3368 | 550 | 233.9 | 144.6 | 3 | 906 | 0 |
| 60 | 1-25 | no | 168 | 30 | 18.5 | 7.6 | 8 | 646 | 0 |
| 60 | 1-25 | yes | 168 | 30 | 18.4 | 7.6 | 7 | 490 | 0 |
| 60 | 26-50 | no | 2528 | 450 | 206.4 | 127.7 | 18 | 805 | 0 |
| 60 | 26-50 | yes | 2528 | 450 | 205.9 | 127.8 | 19 | 779 | 0 |
| 60 | 51+ | no | 672 | 125 | 55.7 | 35.2 | 3 | 953 | 0 |
| 60 | 51+ | yes | 672 | 125 | 55.4 | 35.0 | 4 | 895 | 0 |
| 90 | open | no | 4851 | 550 | 215.9 | 148.1 | 18 | 378 | 0 |
| 90 | open | yes | 4851 | 550 | 215.6 | 147.7 | 17 | 389 | 0 |
| 90 | 1-25 | no | 72 | 10 | 4.8 | 2.9 | 4 | 800 | 0 |
| 90 | 1-25 | yes | 72 | 10 | 4.8 | 2.7 | 2 | 979 | 0 |
| 90 | 26-50 | no | 263 | 40 | 15.6 | 9.0 | 5 | 718 | 0 |
| 90 | 26-50 | yes | 263 | 40 | 15.2 | 8.8 | 3 | 873 | 0 |
| 90 | 51+ | no | 4516 | 550 | 215.7 | 148.2 | 18 | 363 | 0 |
| 90 | 51+ | yes | 4516 | 550 | 215.3 | 147.7 | 17 | 409 | 0 |

All 30,000 runs resolved (26,000 excluding identical early fields). On day 90, Dwarves made up 1,527 of 4,851 open entrants but won 999/1,000 without protection and 998/1,000 with it. Restricting the field to level 51+ did not remove that concentration. In the two smaller brackets, protection raised the leading owner's win rate from 80% to 97.9% and from 71.8% to 87.3%. These results favor free targeting for the next trial. Repeat with other populations and controlled equipment before attributing the effect to race alone.

## Roster size versus lord level

Day 30, unrestricted same-owner attacks. Mean gross gold **per lord per tournament** vs a 100 gold fee:

| Field | Lords with 1–5 | Gold | Lords with 6–10 | Gold |
|---|---:|---:|---:|---:|
| Open | 293 | 64.1 | 107 | 123.4 |
| 1–25 | 246 | 83.0 | 64 | 68.4 |
| 26–50 | 47 | 89.9 | 43 | 69.1 |

The direction reverses in both brackets. Higher-level lords are overrepresented in the larger roster group. Splitting fields also changes opponents and prize ladders. This does not isolate the marginal value of one more warrior. Keep the fee flat for now and compare matched rosters within levels before introducing a surcharge.

The day-30 open field paid 275 warriors belonging to 163.7 lords on average; 74.0 lords collected multiple awards. Just 10 different lords won across 1,000 seeds. Human and Dwarf warriors split all wins 531/469 despite accounting for only 799 of 1,695 entrants. With protection the split was 606/394. Composition, level and equipment are not controlled by race.

### Day 60: one warrior or seventeen?

With unrestricted attacks, Dwarves won all 1,000 open tournaments and one lord won 965. Retest the first 100 seeds with only that lord's roster changed. Lord 33 is level 66 on the balanced plan. Its Dwarf Berserker `33-13` has 588 HP, 283 damage, 456 defense, 216 accuracy, 194 agility and 267 speed, all with ordinary equipment. Every variant remains in the same 3,001+ payout band.

| Lord 33 roster | Wins / 100 | Mean paid places | Mean gross gold | From other warriors |
|---|---:|---:|---:|---:|
| All 17 | 96 | 2.98 | 5,576.82 | 91.38 |
| Berserker alone | 97 | 1.00 | 5,526.08 | 0 |
| Other 16 only | 0 | 1.95 | 94.92 | 94.92 |

The other warriors often cash but this lord's title advantage survives removing all of them. This is a selected outlier, not an estimate for all lords. Changing the field changes the random draws even with the same seed. A repeat across independent seasons should measure both title concentration and total awards per owner.

## Barehand tournament replay

`--barehand` changes only the tournament snapshots. Rebuild stats from templates and assigned points without weapons, armour, enchantments or matchup bonuses. The season still uses normal PvP gear. Verified matching lords, levels, plans, warrior IDs, classes, races and HP across all five dates. Same fees, seeds and rules. All 30,000 barehand runs resolved, including the 4,000 duplicate early bracket runs.

```sh
bun scripts/tournament-rosters.ts --personal=linear --barehand > /tmp/bare.json
bun run study:tournaments /tmp/bare.json 1000 > /tmp/bare.jsonl
bun scripts/report-tournaments.ts < /tmp/bare.jsonl
bun scripts/tournament-outlier.ts /tmp/bare.json
```

Open field with unrestricted targeting, 1,000 replays per date. Pairs show **equipped → barehand**. The leading lord can change between conditions.

| Day | Dwarf wins | Distinct winning lords | Most wins by one lord | Mean lords paid |
|---:|---:|---:|---:|---:|
| 7 | 726 → 637 | 72 → 21 | 89 → 149 | 73.4 → 73.1 |
| 14 | 761 → 899 | 52 → 58 | 356 → 85 | 150.2 → 146.7 |
| 30 | 469 → 842 | 10 → 13 | 312 → 951 | 163.7 → 173.5 |
| 60 | 1,000 → 1,000 | 5 → 21 | 965 → 249 | 234.3 → 270.0 |
| 90 | 999 → 1,000 | 18 → 19 | 378 → 588 | 215.9 → 260.1 |

On day 30, lord 204 won 793 times with a Dwarf Lord and 158 with a Black Goblin. Rune Dwarves won the other 49. On days 60 and 90 **Dwarf Berserkers won all 2,000** despite representing only 24/3,368 and 290/4,851 warriors. The leading warrior changed from `138-14` (249 wins) to `117-13` (588). In the first 100 day-60 seeds, lord 33's Berserker fell from 96 wins to 19 with the complete army, from 97 to 19 alone. Its other 16 still won none.

Protecting allies left Dwarves at 1,000/1,000 on both late dates. In the separate 51+ field with unrestricted targeting, Dwarves won 986 and 1,000. The day-90 26–50 field instead gave Goblins 839 wins. Removing gear changes which owners benefit but does not resolve late-game class concentration. The underlying season still determines recruits and progression; this does not establish a base-stat cause. Next isolate Berserker availability, personal progression and racial targeting before changing the catalog.

## Training and level audit

See the [interactive lord 117 ledger](lord-117.html) for daily totals, every 12-hour grant, investments and cash flow under three personal progression curves. [Curve comparison and reproduction](training.md#personal-curve-pilot).

The barehand fields inherit a **training selection bias**. Five shared credits per 12-hour reset plus permanent increases equal to the roster size at each training investment. One visit focuses on the highest-XP veteran if protected by the shopping policy (level 5 for veterans, 16 for mixed, never for recruits); otherwise it chooses the most expensive warrior, first in a tie. If that target falls and cannot recover, unused sessions wait. The simulator explicitly reserves the first Berserker purchase at lord level 55. It does not reserve an Elf Lord at 45. These are bot choices, not player restrictions.

In the baseline, 4,360 of 6,723 recruits (including replacements) never trained. Only 18 of 321 Elf Lords trained (5,230 sessions total), compared with 87 of 290 Berserkers (434,940). Of 4,851 final warriors, the median level was 19; 64 reached 100, 16 reached 200, one reached 300. In this historical control level L started at 150 × (L−1) × L XP. Level 100 is a possible milestone, not an enforced cap.

Lord 117 (training-army, recruits) reached 45 on day 47, bought the first Elf Lord on day 48 and the Berserker on day 57. Its allowance rose from 153 per reset at the elf purchase to 220 at the Berserker purchase and 433 at season end. The Berserker used 21,652 of 29,390 sessions, earning 19,094,269 training XP and 87,394 PvP XP. Total 19,181,663 lies between 19,170,900 for level 358 and 19,278,300 for 359. The first daily shop on day 63 already showed level 102.

Rerun the same seed changing only lord 117's training preference. Subsequent shopping, battles and RNG consumption may diverge. Track the first Elf Lord and first Berserker:

| Policy | Elf level when Berserker purchased | Final elf sessions / level | Final Berserker sessions / level |
|---|---:|---:|---:|
| Baseline | 37 | 471 / 45 | 21,652 / 358 |
| Prefer elf until Berserker purchase | 106 | 2,822 / 109 | 21,491 / 356 |
| Keep prioritizing elf | 106 | 24,058 / 364 | 0 / 22 |

In the switch run the first shop on day 63 showed both at 107. Comparing the two specialists **across** runs in 10,000 barehand duels (tournament seeds 1–10,000, balanced allocation), the level-364 elf beat the level-358 Berserker 9,832 times. That is not a simultaneous roster or a free-for-all result.

Audit mode tracks recruits by object rather than slot, including removed warriors. It checks both XP sources against each personal level, reconciles sessions and XP by lord, and checks the separate PvP pool. All three runs passed.

```sh
bun scripts/tournament-rosters.ts --personal=linear --audit > /tmp/audit.json
bun scripts/tournament-rosters.ts --personal=linear --audit --focus=switch > /tmp/switch.json
bun scripts/tournament-rosters.ts --personal=linear --audit --focus=elf > /tmp/elf.json
```

## Extraordinary weapons · separate PvP control

Replace one ordinary weapon in a mirrored five-versus-five V2 attack, one warrior per race. Lord and personal level both equal the item's minimum. Use the strongest unlocked class per race, balanced stat gains and unlimited ordinary equipment budget under the simulator's score ordering. Hold armour and enchantments fixed. Average over five possible carriers, 2,000 matched seeds each. Eligibility is unknown, so all races are experimental carriers; infer missing damage types from subclass. This measures attack wins, not tournament wins, drop rates or seasonal effects.

| Item | Level | Ordinary win % | Replacement win % |
|---|---:|---:|---:|
| Soul Slicer | 30 | 50.40 | 67.62 |
| Neptunes Trident | 60 | 50.80 | 40.00 |
| Soul Piercer | 30 | 50.40 | 60.24 |
| Spirit Glaive | 32 | 48.60 | 58.72 |
| Ethereal Carver | 60 | 50.80 | 37.84 |
| Soul Carver | 30 | 50.40 | 85.19 |
| Ethereal Slicer | 60 | 50.80 | 32.07 |
| Ethereal Piercer | 60 | 50.80 | 26.72 |
| Ethereal Crusher | 60 | 50.80 | 35.33 |

Soul Carver merits a repeat-win trial. All five level-60 replacements won less often than the ordinary setup, which equipped Mjollir on every race. These catalog entries are historical references, not approved prize stats.
