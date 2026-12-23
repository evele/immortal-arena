# Next Definitions

This file tracks what must be defined next before or during early implementation. Keep it focused on decisions that unblock building the game.

## Technical Direction To Confirm

- Frontend preference: Vue, not React.
- Runtime/backend preference: Bun instead of Node where practical.
- Database: SQLite is acceptable for the first off-chain prototype.
- Tests: Vitest is likely acceptable, especially for pure combat/game logic.
- ORM/query layer is undecided; SQL-first is acceptable unless migrations/types become painful enough to justify Drizzle, Kysely, or another lightweight layer.
- The pure combat engine runs in Bun with tests under `tests/`.

## Design Definitions Needed Next

### 1. Warriors And Market

[Catalog V2](combats/catalog-balance-v2.md) and the [scaled action limit](combats/scaled-limit.md) are approved. Keep all current prices and unlocks. Seven warriors around level 50 is a reference for progression design. The actual slot curve remains open.

### 2. Progression

Use [three months and one daily refresh](design-notes.md#2026-12-14--season-length-and-progression) as a trial. Compare the time to unlock and buy Dwarf Berserker for committed players with the progress of late arrivals. Keep seasonal carryover and financial mechanics outside the simulation.

The approved PvP range is −10 to +15 lord levels. The [initial population experiment](population-study.md) used ±10. The repeat-target lock per reset remains a hypothesis. Test XP and gold multipliers based solely on the difference in lord levels. No maximum lord level has been set.

Five daily PvP attacks are confirmed. The following are hypotheses for the first progression comparison.

- Model one lord point per level. Let players spend it on salary, an extra daily attack, an extra warrior slot or extra daily training. Slot growth would depend on point allocation.
- Model lord XP only for the attacker on a win or draw. After spending the level 2 point on attacks or salary, compare days to level 4 and gold available for a newly unlocked warrior.
- The [level 1 snapshot](examples/source-guild-snapshot.md) shows a salary of 50 gold, five daily training sessions, one slot and 300 XP to reach level 2. It does not establish the salary increment.
- Test +50 daily gold for the first salary point and compare fixed increments with increments that track market prices. The original upgrade formula is unknown.
- For later training, compare +1 session against the [Iceman guide](iceman-newbie-guide.md) rule based on owned warriors. Check whether buying slots first gives a permanent advantage. The recalled training match pits a selected warrior against a trainer of a chosen level. XP on a training draw remains unverified.
- Review the [warrior progression trial](progression-study.md). Compare daily training credits, test mixed stat allocations and settle PvP draws and wound rules.
- Preserve the [approved combat rules](stats-and-formulas.md) as the control for later equipment trials.

### 3. Items And Equipment

- Whether equipment enters MVP 1 or later.
- Use the [agreed equipment rules](items-and-equipment.md#first-equipment-trial). Compare opening affordability before tuning stats.
- Extend the [first item study](first-item.md) to include PvP gold and the choice between saving attacks and spending them.
- Review the [equipment study](equipment-study.md). Test moving training from the protected veteran to a new recruit. Review the [65% resale and armour trial](equipment-trade.md) before fixing the weakness percentage.

### 4. Economy And Rewards

- Starting gold final MVP value.
- Use the [50% PvP gold baseline](economy-and-rewards.md) for equipment trials. Confirm draw payouts and rounding later.
- XP reward formula.
- Salary rules.
- Healing/recovery costs.
- Market price curve.
- Anti-farming constraints for attacking weak/demo/inactive lords.

Target doc: `docs/economy-and-rewards.md`.

### 5. Wounds, Recovery, And Daily Loop

- Whether battle HP persists exactly after combat.
- Whether defeated warriors can attack or only defend after recovery.
- Free recovery vs paid healing vs timed healing.
- Daily attack reset timing.
- Attack stacking cap.
- Whether training sessions share the same reset model.

Target doc: `docs/daily-loop-and-recovery.md`.

## Useful BloodArena Source Material To Mine

- Warrior/race tendencies.
- Original item classes and subclasses.
- Example battle/training logs.
- Original market unlock rhythm.
- Salary, reset, and attack stacking behavior.
- Tournaments, fame, seasons and special attributes are outside MVP 0. Revisit [prizes and training restrictions](design-notes.md#tournaments-deferred) when designing tournaments.

## Next Session Suggested Order

1. Define lord and warrior progression, including XP and roster slots.
2. Define starting gold, rewards, salaries and recovery costs.
3. Review the playable off-chain slice against these decisions.
4. Implement the web prototype. Test equipment later against the unequipped baseline.
