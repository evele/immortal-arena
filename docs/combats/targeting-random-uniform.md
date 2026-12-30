# Combat targeting by racial hatred

Model C applies to both sides. Each warrior picks a target when its action resolves. This choice is separate from the lord’s choice of opponent before battle.

1. Consider opposing warriors with HP above zero, including wounded warriors.
2. If any belong to the race the actor hates, keep only those enemies. The cycle is Orc → Human → Goblin → Elf → Dwarf → Orc.
3. Otherwise keep every living enemy.
4. If the actor’s previous attack missed or dealt zero final damage and there is another candidate in this pool, remove the previous target for this action.
5. Draw one uniform index from the eligible pool using one seeded RNG value, even for a single candidate. Then resolve the usual hit and damage rules.

Rebuild the pool for every action. Each warrior remembers only its own last failed target within this battle. Another failure replaces the remembered target. Positive damage clears it. Other warriors’ actions do not affect this memory. A defeat immediately removes the target, including for later actions in the same tick. Multiple warriors may choose the same living enemy. Combat ends on elimination.

For example, a Dwarf facing two Orcs and an Elf has a 50% chance of targeting each Orc. After missing Orc A or dealing zero damage to it, the Dwarf must attack Orc B next if both are alive. If only Orc A and the Elf remain, the Dwarf must attack Orc A again. The Elf becomes eligible once both Orcs fall.

The [initial hatred priority study](../hatred-priority.md) predates the one-action exclusion. Seeded randomness remains off-chain for the MVP.

## Check against priority alone

Replayed the [mixed-class 3 vs 3 scenarios](../hatred-priority.md#controlled-3-vs-3) at full HP with 50,000 matched seeds per level (5, 15, 30, 50). Count each streak once when the same warrior's third consecutive attack on the same target causes no HP loss for the third time. Classify alternatives at the third attack after applying hatred priority.

| Metric | Priority alone | With one-action exclusion |
|---|---:|---:|
| Streaks with another eligible target | 98,620 | 0 |
| Streaks with only one eligible target | 170,452 | 171,260 |
| Draws out of 200,000 | 2,925 | 2,882 |
| Share of attempts targeting Elves | 20.16% | 20.10% |
| Share targeting Humans | 24.27% | 24.31% |
| Share targeting Goblins | 14.44% | 14.40% |

The same battle may include several streaks. These shares measure targeting frequency across all attempts in the sample. Season rankings and other army sizes were outside this check.
