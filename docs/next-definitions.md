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

- Define lord and warrior XP curves, rewards, stat growth and point allocation.
- Define roster slots by lord level and how wounded warriors affect availability.
- Preserve the [approved combat rules](stats-and-formulas.md) as the control for later equipment trials.

### 3. Items And Equipment

- Whether equipment enters MVP 1 or later.
- Item classes and slots.
- Item subclasses or restrictions by warrior class/race.
- Stat bonuses per item type.
- Minimum warrior level requirements.
- Purchase/equip/unequip rules.
- Whether items persist, bind, break, or can be sold later.

Target doc: `docs/items-and-equipment.md`.

### 4. Economy And Rewards

- Starting gold final MVP value.
- Battle gold reward formula.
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
- Tournament, fame, seasons, and special attributes are later inspiration, not MVP 0 requirements.

## Next Session Suggested Order

1. Define lord and warrior progression, including XP and roster slots.
2. Define starting gold, rewards, salaries and recovery costs.
3. Review the playable off-chain slice against these decisions.
4. Implement the web prototype. Test equipment later against the unequipped baseline.
