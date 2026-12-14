# Combat Model: Hit Resolution Proportional

This model compares Accuracy with weighted evasion. See [mirror duels and mixed armies](hit-comparison.md) for the V1 experiment.

## Status

Approved for V2 with weights 1.2 and 0.12. See [the V2 preset](../stats-and-formulas.md).

It keeps Accuracy focused on hit chance only.

## Formula

```text
evasion = defenderAgility * agilityWeight + defenderSpeed * speedWeight
hitChance = clamp(attackerAccuracy / (attackerAccuracy + evasion) * 100 + hatredBonus, 10, 90)
```

If `attackerAccuracy + evasion` is `0`, use `50` as the fallback hit chance before clamps.

## Rules

1. Build hit chance from the ratio between attacker Accuracy and total contested stats.
2. Clamp the result to the inclusive `10` to `90` range.
3. Roll seeded randomness once for hit resolution.
4. If the roll is within hit chance, the attack hits.
5. If the roll is outside hit chance, the attack misses.
6. Accuracy does not add extra damage in this model.
7. Agility only affects hit avoidance in this model.

## Starter Matchup Examples

Using the level 1 MVP catalog with historical weights 2 and 0.2 and a 25-point hatred bonus where applicable.

- Human Wretch Accuracy `5` vs Scrawny Goblin Agility `4` -> about `60%` (includes hatred) hit chance.
- Elf Slave Accuracy `4` vs Dwarf Slave Agility `3` -> about `63%` (includes hatred) hit chance.
- Wretched Orc Accuracy `2` vs Elf Slave Agility `4` -> about `19%` hit chance.
- Dwarf Slave Accuracy `3` vs Goblin Agility `4` -> about `24%` hit chance.

## Notes

- This model scales naturally across low and high stat ranges.
- It makes poor-Accuracy attackers noticeably less reliable against agile targets.
- It is less direct to tune than the linear model because there is no separate base chance.
