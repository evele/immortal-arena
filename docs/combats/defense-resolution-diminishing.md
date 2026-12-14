# Combat Model: Defense Resolution With Diminishing Returns

This alternative defines Defense as proportional mitigation with diminishing returns rather than direct flat damage subtraction.

## Status

Selected for the current catalog balance pass with K = 45.

## Formula

```text
mitigation = defenderDefense / (defenderDefense + 45)
finalDamage = floor(adjustedDamage * (1 - mitigation))
```

Equivalent form:

```text
finalDamage = floor(adjustedDamage * 45 / (defenderDefense + 45))
```

Where:

- `adjustedDamage` is the damage after hit resolution, damage roll, and racial hatred.
- `defenderDefense` is the defending warrior's current Defense stat.
- `45` is the current Defense scale constant (`K`). At `45` Defense, mitigation is `50%`; at `90`, it is about `66.7%`; it never reaches `100%` before integer rounding.
- `floor` keeps combat damage and HP integer-valued. A positive fractional result below `1` becomes a `0 damage` hit.

## Rules

1. Resolve hit chance first.
2. Resolve rolled attack damage.
3. Apply racial hatred damage adjustment if the matchup qualifies.
4. Apply proportional Defense mitigation using the formula above.
5. Round the resulting damage down to an integer.
6. If final damage is `0`, log a zero-damage hit. The proportional formula itself does not produce a true `100%` armor absorption.
7. There is no per-hit minimum damage floor.
8. Armor chip is disabled for the current Defense balance iteration. This isolates proportional mitigation from extra true damage on frequent attacks.

## Starter Matchup Examples

Using the level 1 MVP catalog before hatred:

- Elf Slave rolled `5` damage into Dwarf Slave Defense `5` -> `4` final damage.
- Human Wretch rolled `4` damage into Scrawny Goblin Defense `2` -> `3` final damage.
- Wretched Orc rolled `9` damage into Human Wretch Defense `4` -> `8` final damage.
- Scrawny Goblin rolled `3` damage into Dwarf Slave Defense `5` -> `2` final damage.

## Calibration Notes

- This is the standard damage-reduction curve family used by games such as Diablo III: each additional Defense point helps, but its marginal benefit falls as Defense grows.
- `K = 45` is the active balance point, selected from the initial `K = 40/45/50` sweep. It remains subject to higher-seed validation.
- Initial results are recorded in `diminishing-defense-simulation.md`. They show that the curve removes the armor lock but that no tested `K` alone balances every race.
