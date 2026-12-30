# Next Definitions

This file tracks what must be defined next before or during early implementation. Keep it focused on decisions that unblock building the game.

## Progress and handoff

- The combat engine and season simulator run in Bun. The [playable off-chain prototype](mvp-0-vertical-slice.md) remains pending. The studies below can proceed independently of prototype development.
- [Current rules](current-decisions.md) use the quadratic 10–20 lord curve, a 50% maximum PvP XP penalty and [one point per additional attack](attack-upgrades.md). Seasons last 90 days. Every 12 hours, salary is paid, rival locks clear and both attack and training balances replenish up to [six grants each](six-reset-comparison.md).
- [Barehand training](barehand-training.md) is the default. Equipment stays assigned for PvP. The 30-season, 400-lord baseline averaged level 54.22. Training and PvP generated 170,566 and 405,719 gold per lord respectively.
- [Opponent selection](rival-choice.md) tested five profiles across 17 investment plans in 30 mixed seasons of 400 lords. Both memory profiles beat neutral on mean rank in every season. Strategic players earned 552 XP per attack versus 469 for neutral players. This is a player behaviour experiment with two seeds. Reward rules stayed unchanged.

### Planned feature: private notes on rival lords

Let each player write, read, edit and delete one private note per rival lord directly from the arena. Keep notes across resets. Only the author can see them. Players enter their own observations manually. Notes never reveal or refresh hidden enemy information.

## Five topics deferred for later review

1. **Small populations and NPCs.** The original game had no NPC lords, according to the player. First compare 10, 20, 30, 50 and 100 human players under current rules against the 400-player baseline. Measure unused attacks, scarce opponents at high levels and progression. Use the findings to decide whether to explore NPCs, their behaviour and ranking eligibility.
2. **Equipment.** Review prices, restrictions and the usefulness of weapons and armour throughout a season.
3. **Warrior market.** Check purchase rates by class relative to unlocks and affordability. Identify classes players routinely skip and why.
4. **Healing.** Define how the Apothecary handles insufficient gold for individual and group treatments.
5. **Draws.** Settle XP and gold payouts for PvP and training draws separately.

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

Use 90 days with a reset every 12 hours. Compare the time to unlock and buy Dwarf Berserker for committed players with the progress of late arrivals. Keep seasonal carryover and financial mechanics outside the simulation.

The approved PvP range is −10 to +15 lord levels. The [initial population experiment](population-study.md) used ±10. Each lord may attack a given rival once per reset. Test XP and gold multipliers based solely on the difference in lord levels. No maximum lord level has been set.

Five base PvP attacks per reset are confirmed. The following are hypotheses for the first progression comparison.

- Model one lord point per level. Let players spend it on salary, an extra attack per reset, an extra warrior slot or extra training per reset. Slot growth would depend on point allocation.
- Model lord XP only for the attacker on a win or draw. After spending the level 2 point on attacks or salary, compare days to level 4 and gold available for a newly unlocked warrior.
- The [level 1 snapshot](examples/source-guild-snapshot.md) shows a salary of 50 gold, five daily training sessions, one slot and 300 XP to reach level 2. It does not establish the salary increment.
- Salary increases by 50 gold per point per reset.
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

- PvP pays 50% of awarded XP in gold and training wins pay 20%. Keep quadratic 10–20 lord progression and 65% equipment resale.
- Market price curve.
- Anti-farming constraints for attacking weak/demo/inactive lords.

Target doc: `docs/economy-and-rewards.md`.

### 5. Wounds, Recovery, And Daily Loop

- Use [persistent HP and warrior availability](daily-loop-and-recovery.md), free recovery every 15 minutes and 2 HP per gold for paid recovery.
- Attacks and training both carry over up to six resets. Retest activity with these balances.

## Lord agents

Review the [agent trial](lord-agents.md) before opening external access. Decide which lords a user-created agent can control, how automated play affects rankings and what the game can spend per active NPC.

## Useful BloodArena Source Material To Mine

- Warrior/race tendencies.
- Original item classes and subclasses.
- Example battle/training logs.
- Original market unlock rhythm.
- Salary, reset, and attack stacking behavior.
- Tournaments, fame, seasons and special attributes are outside MVP 0. Revisit [prizes and training restrictions](design-notes.md#tournaments-deferred) when designing tournaments.

## Historical studies

Use the [established 17 plans](balance-plans.md) and their original population split for balance comparisons. Track XP titles separately from mean position and top-ten rates. Keep the seasonal attribute experimental.

Use [random warrior purchases](balance-plans.md#random-warrior-purchases) with `--random-shopping` for the next comparison. Keep the [fixed 20% validation](balance-plans.md#validation-at-20-training-gold) as a historical control. Random purchases changed balanced titles from 49 to 23 out of 54. Training + attacks led titles per entry and training + slots led mean rank. Training gold is confirmed at 20%.

The [healing comparison](healing-balance.md) tested 11 settings across 198 seasons. The 2 HP/gold price and 15-minute recovery are confirmed. With full care only 2 of 1,800 lords unlocked the Berserker. At 4 HP/gold, 70 unlocked it and 64 bought it, while balanced took 17 of 18 titles.

The [competing care trial](competing-care.md) found 50/90 titles for full care, the highest mean XP for last-visit payment and the best mean rank for free recovery. No lord reached level 55. The [100 vs 200 comparison](attack-budget.md) raised the maximum to 52. Champions used 92% of attacks at 200, with 80% of rewarded fights against lower levels. The maximum PvP XP penalty is now 50%. The [200-lord rerun](attack-budget.md#200-lords-with-the-50-penalty-cap) produced one Berserker purchase on day 90. The [400-lord comparison](attack-budget.md#400-lords-with-the-50-penalty-cap) also produced one purchase on day 90. Mean champion level rose from 49.51 to 50.83. Champions averaged 102 expired attacks at both sizes. Retain competing policies when comparing tariffs. Defer the seasonal attribute indefinitely.

The [logarithmic trial](logarithmic-progression.md) kept 10 equal-level victories at level 1 and reached 20 at level 50. The maximum observed level was 36. Keep the fixed ten-win curve for historical comparisons.

The [three additional curve trials](progression-curves.md) peaked at level 44 for log 10–15, 43 for linear 10–20 and 47 for quadratic 10–20. These results used 24-hour resets.

The [12-hour reset pilot](reset-12h.md) produced Berserker purchases in every season tested, with buyer rates from 48.88% to 74.17% across four curves. The [five additional curves](reset-12h.md#additional-curves-at-12-hours) gave buyer rates of 44.68% for quadratic 10–18, 42.14% for quadratic 10–20 and 26.38% for linear 10–20. Quadratic 10–20 is the selected lord curve. Use `--curve=fixed` for the former ten-win control. Keep the 24-hour control available.
