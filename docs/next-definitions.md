# Next Definitions

This file tracks what must be defined next before or during early implementation. Keep it focused on decisions that unblock building the game.

## Handoff · 2026-12-30

- [Combat](combats/targeting-random-uniform.md) prioritizes the hated race. After a miss or zero damage, skip the last target for one action if the priority pool contains another enemy. Initiative stays at 300. The action ceiling is 350 at mean lord level 70.
- [Recovery](daily-loop-and-recovery.md) charges the whole army order only when affordable. Individual care remains available. A training draw pays half personal XP rounded down and no gold.
- [Arena](mvp-0-vertical-slice.md) keeps inactive rivals available. Defenders see only aggregate attacks received, wins, draws and losses. The attacker can read the combat log.
- [Championship](current-decisions.md) uses cumulative lord XP and breaks ties by PvP KDA, counting attacks and defenses. The four historical viewers now show sortable KDA alongside the original standings. New runs use the tiebreaker. Other rankings are informational.
- Keep one extra warrior slot per point. Players decide how many slots to buy and fill. Keep the current warrior catalog, [armour trial](armour-weakness-study.md) and [enchanted item prices](enchanted-items-study.md).

## Next work

**Warrior progression:** [Level 100 calibration](training.md#level-100-calibration) reached 0.104% of recruits across 12 mixed seasons with zero-floor fatigue. Use the calibrated curve for new runs. Recheck tournament balance on these rosters; level 100 effects remain open.

**Tournament follow-up (2026-12-31):** [Barehand replay](tournaments.md#barehand-tournament-replay): Dwarf Berserkers won all 2,000 unrestricted open replays on days 60 and 90. Isolate class availability, personal progression and racial targeting across more seasons. One fee per lord, individual warrior placements, 80% MTT pool. Compare matched rosters within levels before adjusting fees. Compare open entry with lord-level brackets. See [design decisions](design-notes.md#tournaments-deferred).

**[Special weapons](items-and-equipment.md#special-non-market-item-source)**. Review the original weapons and decide their effects and how players obtain them. Test whether winning Soul Carver increases the chance of repeat wins. Compare tournament rewards with alternative acquisition routes.

## Later work

1. Build the [playable off-chain prototype](mvp-0-vertical-slice.md). Start with creating a lord, buying a starter with the initial 750 gold and persisting both. Then connect the arena, battle log, anonymous defense summary, rewards and recovery.
2. Before competitive seasons, decide what carries over between seasons. The simulator currently treats undefeated participants as tied above finite KDA at equal XP, gives idle lords zero KDA and shares places on a double tie.
3. Implement [private rival notes](#planned-feature-private-notes-on-rival-lords) when adding the arena tools.
4. Defer NPC activation until launch conditions are clearer. The [human-only pilot](small-populations.md) found no eligible rival with attacks remaining in 71%, 12% and 4% of visited resets for 10, 50 and 100 lords respectively. NPC participation and rewards remain open.

## Simulation references

- The combat engine and season simulator run in Bun. The [playable off-chain prototype](mvp-0-vertical-slice.md) remains pending. The studies below can proceed independently of prototype development.
- [Current rules](current-decisions.md) use the quadratic 10–20 lord curve, a 50% maximum PvP XP penalty and [one point per additional attack](attack-upgrades.md). Seasons last 90 days. Every 12 hours, salary is paid, rival locks clear and both attack and training balances replenish up to [six grants each](six-reset-comparison.md).
- [Barehand training](barehand-training.md) is the default. Equipment stays assigned for PvP. The 30-season, 400-lord baseline averaged level 54.22. Training and PvP generated 170,566 and 405,719 gold per lord respectively.
- [Opponent selection](rival-choice.md) tested five profiles across 17 investment plans in 30 mixed seasons of 400 lords. Both memory profiles beat neutral on mean rank in every season. Strategic players earned 552 XP per attack versus 469 for neutral players. This is a player behaviour experiment with two seeds. Reward rules stayed unchanged.
- [Warrior targeting](hatred-priority.md) now prioritizes living enemies of the hated race. Full-health replays of the same encounters reduced draws from 2.98% to 1.72%. Fresh seasons produced 1.69%.
- [PvP draws](economy-and-rewards.md#working-rule) grant half the victory rate to the lord and a matching XP pool shared among surviving attackers. The [V2 action budget](combats/scaled-limit.md) now scales through level 70 and caps at 350.
- [Group healing](daily-loop-and-recovery.md) requires enough gold for the full order.
- On a training draw, the warrior earns half the XP of a win, rounded down. The lord receives no gold or XP.

### Planned feature: private notes on rival lords

Let each player write, read, edit and delete one private note per rival lord directly from the arena. Keep notes across resets. Only the author can see them. Players enter their own observations manually. Notes never reveal or refresh hidden enemy information.

## Technical Direction To Confirm

- Frontend preference: Vue, not React.
- Runtime/backend preference: Bun instead of Node where practical.
- Database: SQLite is acceptable for the first off-chain prototype.
- Tests: Vitest is likely acceptable, especially for pure combat/game logic.
- ORM/query layer is undecided; SQL-first is acceptable unless migrations/types become painful enough to justify Drizzle, Kysely, or another lightweight layer.
- The pure combat engine runs in Bun with tests under `tests/`.

## Rules to use during implementation

- [Catalog V2](combats/catalog-balance-v2.md) keeps the existing costs and unlocks. Each lord starts with one slot and gains one point per level. A point adds one slot, one attack, 50 salary gold or one training session per warrior owned when spent.
- [PvP](current-decisions.md) allows one attack per rival per reset within −10 to +15 lord levels. Inactivity does not remove a lord. A PvP win or draw pays 50% of awarded lord XP in gold. Training wins pay 20% of personal XP in gold.
- [Recovery](daily-loop-and-recovery.md) uses persistent HP, free recovery every 15 minutes and 2 HP per gold rounded up per warrior. MVP 0 uses manual recovery.
- [Equipment](items-and-equipment.md) stays outside MVP 0. Keep 65% resale and the provisional 25% armour weakness for simulations. Decide when to introduce equipment after the first playable loop.

## Lord agents

Review the [agent trial](lord-agents.md) before opening external access. Decide which lords a user-created agent can control, how automated play affects rankings and what the game can spend per active NPC.

## Useful BloodArena Source Material To Mine

- Warrior/race tendencies.
- Original item classes and subclasses.
- Example battle/training logs.
- Original market unlock rhythm.
- Salary, reset, and attack stacking behavior.
- Tournaments, fame, seasons and special attributes are outside MVP 0. See [tournament rules and proposed trials](design-notes.md#tournaments-deferred).

## Historical studies

Use the [established 17 plans](balance-plans.md) and their original population split for balance comparisons. Track XP titles separately from mean position and top-ten rates. Keep the seasonal attribute experimental.

The [random warrior purchase trial](balance-plans.md#random-warrior-purchases) used `--random-shopping`. Keep the [fixed 20% validation](balance-plans.md#validation-at-20-training-gold) as a historical control. Random purchases changed balanced titles from 49 to 23 out of 54. Training + attacks led titles per entry and training + slots led mean rank. Training gold is confirmed at 20%.

The [healing comparison](healing-balance.md) tested 11 settings across 198 seasons. The 2 HP/gold price and 15-minute recovery are confirmed. With full care only 2 of 1,800 lords unlocked the Berserker. At 4 HP/gold, 70 unlocked it and 64 bought it, while balanced took 17 of 18 titles.

The [competing care trial](competing-care.md) found 50/90 titles for full care, the highest mean XP for last-visit payment and the best mean rank for free recovery. No lord reached level 55. The [100 vs 200 comparison](attack-budget.md) raised the maximum to 52. Champions used 92% of attacks at 200, with 80% of rewarded fights against lower levels. The maximum PvP XP penalty is now 50%. The [200-lord rerun](attack-budget.md#200-lords-with-the-50-penalty-cap) produced one Berserker purchase on day 90. The [400-lord comparison](attack-budget.md#400-lords-with-the-50-penalty-cap) also produced one purchase on day 90. Mean champion level rose from 49.51 to 50.83. Champions averaged 102 expired attacks at both sizes. Retain competing policies when comparing tariffs. Defer the seasonal attribute indefinitely.

The [logarithmic trial](logarithmic-progression.md) kept 10 equal-level victories at level 1 and reached 20 at level 50. The maximum observed level was 36. Keep the fixed ten-win curve for historical comparisons.

The [three additional curve trials](progression-curves.md) peaked at level 44 for log 10–15, 43 for linear 10–20 and 47 for quadratic 10–20. These results used 24-hour resets.

The [12-hour reset pilot](reset-12h.md) produced Berserker purchases in every season tested, with buyer rates from 48.88% to 74.17% across four curves. The [five additional curves](reset-12h.md#additional-curves-at-12-hours) gave buyer rates of 44.68% for quadratic 10–18, 42.14% for quadratic 10–20 and 26.38% for linear 10–20. Quadratic 10–20 is the selected lord curve. Use `--curve=fixed` for the former ten-win control. Keep the 24-hour control available.
