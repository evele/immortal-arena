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
- Use the [Iceman guide](iceman-newbie-guide.md) rule: count owned warriors when spending each training point. Check how recruiting before training affects progression. XP on a training draw remains unverified.
- Review the [warrior progression trial](progression-study.md). Compare daily training credits, test mixed stat allocations and settle PvP draws and wound rules.
- Preserve the [approved combat rules](stats-and-formulas.md) as the control for later equipment trials.

### 3. Items And Equipment

- Whether equipment enters MVP 1 or later.
- Use the [agreed equipment rules](items-and-equipment.md#first-equipment-trial). Compare opening affordability before tuning stats.
- Extend the [first item study](first-item.md) to include PvP gold and the choice between saving attacks and spending them.
- Review the [equipment study](equipment-study.md). Test moving training from the protected veteran to a new recruit. Review the [65% resale and armour trial](equipment-trade.md) before fixing the weakness percentage.

### 4. Economy And Rewards

Starting gold is set at 750 per lord.

- Use the [50% PvP gold baseline](economy-and-rewards.md) for equipment trials. Confirm draw payouts and rounding later.
- XP reward formula.
- Salary rules.
- Healing/recovery costs.
- Market price curve.
- Anti-farming constraints for attacking weak/demo/inactive lords.

Target doc: `docs/economy-and-rewards.md`.

### 5. Wounds, Recovery, And Daily Loop

- Use [persistent HP and warrior availability](daily-loop-and-recovery.md). Calibrate the gold rate for healing based on remaining HP. Compare intervals for automatic full recovery with persistent damage from PvP and training.
- Daily attack reset timing.
- Attack stacking cap.
- Whether training sessions share the same reset model.

## Lord agents

Review the [agent trial](lord-agents.md) before opening external access. Decide which lords a user-created agent can control, how automated play affects rankings and what the game can spend per active NPC.

## Useful BloodArena Source Material To Mine

- Warrior/race tendencies.
- Original item classes and subclasses.
- Example battle/training logs.
- Original market unlock rhythm.
- Salary, reset, and attack stacking behavior.
- Tournaments, fame, seasons and special attributes are outside MVP 0. Revisit [prizes and training restrictions](design-notes.md#tournaments-deferred) when designing tournaments.

## Next Session Suggested Order

Use the [established 17 plans](balance-plans.md) and their original population split for balance comparisons. Track XP titles separately from mean position and top-ten rates. Keep the seasonal attribute experimental.

1. Resume from the [corrected 17-plan pilot](balance-plans.md). Validate 20% training gold across more seeds, arrival schedules and shopping rotations. Investigate why balanced wins titles but training + slots has a much better mean rank. Check which races and purchase policies drive the gap.
2. Compare healing policies and prices with the same 17 plans, guide training credits, daily login habits and XP-only training rewards. Track Berserker purchases, training income versus PvP, healing bills and missed actions. Start with 2 HP/gold and free recovery every 15 minutes. Neither is final.
3. Revisit the secret seasonal warrior attribute only after the baseline. Repeat the bonus trial with the original 17 plans before drawing conclusions. The exploratory 20-plan results and retroactive training-credit studies are historical only.

## Remaining decisions after the recovery study

- Test sparse populations and active NPCs. Choose population size, targeting, attack frequency, repeat protection, rewards and ranking eligibility.
- Set daily reset timing, salary growth, attack and training carryover, draw rewards, progression curves and equipment balance. Decide how the Apothecary handles individual and group purchases with insufficient funds.
- Review MVP 0 scope and build the playable off-chain web prototype. Keep later studies separate from prototype requirements.
- Revisit agent costs and delegation, tournaments and prizes, immortality and seasonal carryover after the core loop.
