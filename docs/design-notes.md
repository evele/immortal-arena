# Design session notes

Keep short dated entries. Label decisions, memories, source evidence and ideas separately. Move confirmed rules to [current decisions](current-decisions.md). Keep the original note when a later session resolves a question.

## 2026-12-14 · Lord progression and opponent availability

- **Confirmed.** Start with five PvP attacks per day. Keep the lord's total XP across level-ups, including overflow. Increase both XP required per level and base XP rewards as levels rise. Exact curves remain open.
- **Recollection.** Only the attacking lord gained XP on wins or draws. It took about ten wins to reach level 2. The [level 1 snapshot](examples/source-guild-snapshot.md) shows 30 XP toward 300. It does not establish the reward for a single win. Test 30 XP for a same-level win and 15 for a draw.
- **Recollection.** Opponents could be up to ten lord levels above or below. Each attacker could challenge each rival once per reset. Confirm the endpoints and whether the lock lasted a day or one reset interval. The [beginner's guide](beginners-guide.md#server-resets) mentions two resets a day. It does not specify the target lock.
- **Observed effect.** Lords far ahead of the population could stockpile more attacks than they could spend. With eight attacks and three eligible rivals left, only three attacks are usable before reset if eligibility stays unchanged. This reduces the value of extra attacks and can slow leaders down.
- **Test.** Compare attacks, salary, slots and training with sparse and dense opponent pools. Track eligible rivals, attacks spent, unused balance, overflow lost at the cap and days to the next unlock. Count distinct eligible lords rather than levels. Include a leader with no eligible rival and a lord who levels up mid-reset.
- **Recollection.** One point per lord level bought salary, attacks, warrior capacity or training. Salary felt weak and attacks attractive. The first salary increase may have been 50 gold. The snapshot only confirms a salary of 50. The [Iceman guide](iceman-newbie-guide.md#lord-stats) ties training gains to owned warriors at purchase. Recalculating later is an alternative to test.
- **Training.** The player recalls choosing one warrior and a trainer level. A [win](examples/training-won-example.md) shows warrior XP and gold. The [draw](examples/training-tie-example.md) reports no reward amount. Keep training XP separate from lord XP.

### XP references

[D&D's advancement table](https://www.dndbeyond.com/sources/dnd/br-2024/creating-a-character#LevelAdvancement) uses cumulative thresholds. [Pathfinder 2e's XP awards](https://pathfinder2.dragonlash.com/rules/game-mastering/rewards/experience-points/) vary with relative opponent level. Test cumulative thresholds and a relative difficulty modifier separately. Set the intended same-level wins per level first, then multiply by the base win reward to derive the XP increment. Apply the modifier only to rewards.

## 2026-12-14 · Population trials

- **Goal.** Players arriving later should have a viable progression path. Compare at equal account age across the [three schedules](population-study.md).
- **Observation.** With five arrivals per day and random targeting, the last cohort spent 150 attacks on average yet 20% stayed at level 1. Prioritizing nearby levels reduced that share to 7%. Offering one same-level simulated opponent per day when only stronger targets remained at levels 1–3 reduced it to zero in this sample.
- **Open.** Test the effect of player choice, inactive accounts, salary and progressively larger armies. A simulated opponent is an experimental option. It has not been added to the game rules.

## 2026-12-14 · Challenging higher-level lords

- **Decision.** The attacker can choose a rival from 10 levels below to 15 above, inclusive. A level 20 lord can challenge level 35, but the level 35 lord cannot initiate the reverse matchup. This gives a strong army more opponents without widening the range for attacks on weaker lords.
- **Open.** Keep the challenge voluntary. Test a reward for beating stronger rivals separately. The population simulator reports attacks against rivals 11–15 levels above as `attacksAbove10`. Use `--legacy-window` to compare against ±10.

## 2026-12-14 · PvP rewards and progression

- **Decision.** Use defender lord level minus attacker lord level to evaluate reward difficulty. A strong army can earn more by beating higher-level lords without a penalty for its own strength. The multiplier values remain open.
- **Clarification.** Seven warriors at level 50 is a remembered example. Progression has no agreed endpoint.

## 2026-12-14 · Season length and progression

- **Recollection.** Early BloodArena rounds lasted about three months with one daily reset. Later rounds may have been shorter. The guide describing two daily resets may reflect another period. A committed player could reach Dwarf Berserker.
- **Trial.** Model three months as 90 days with one daily refresh. Measure when active players unlock Dwarf Berserker at lord level 55, when they can afford its 16,800 gold price, and how much of the season remains to use it. Check for long stretches without new goals and the wait until a fresh start for late arrivals.
- **Sanity check.** At ten same-level wins per level, reaching lord level 55 takes 540 wins. Five attacks per day yield only 450 attempts over 90 days. Test investment in attacks and difficulty rewards before choosing the XP curve. Level 55 is a milestone, not a cap.

## 2026-12-14 · Future ideas outside MVP 0

- **Seasonal legacy.** A full wipe was part of the original game. Explore letting a player keep one warrior or one legendary weapon, possibly through NFT ownership. What resets and what persists remain undecided.
- **Immortality.** A warrior reaching personal level 100 could become Immortal. This is a warrior milestone independent of lord level. Its effects across seasons are open.
- **Deferred economy idea.** Explore whether crypto locked against a character could generate yield for prizes. No economic mechanism, NFT requirement or blockchain work is part of the current progression study.

## 2026-12-14 · First 90-day trials

- **Experiment.** [Season study](season-study.md) compares five investment plans, two purchasing orders and a separate catch-up test. The level 55 purchase was attainable within 90 days. No new economy rules are approved.
- **Observation.** Salary and balanced plans did well. Army expansion depended heavily on filling new slots before replacing existing classes. Restoring missed attacks helped late arrivals early, but a substantial final gap remained.
- **Open.** Check salary against real expenses, training against a trainer model, and late-player opponent quality before setting permanent rates.

## Training discussion

- **Proposal.** [Training draft](training.md) separates personal warrior progression from lord XP. Check trainer scaling across radically different classes before replacing the season proxy. No numeric rewards or trainer rules have been approved.

## Starting gold and early equipment

- **Recollection.** Starting gold covered one warrior. Waiting until roughly four daily attack allowances had accumulated made a first item affordable. The remembered 500 gold is uncertain. Check the pacing with the current catalog.
- **Trial.** Keep the season study's 720 starting gold and 50 per daily payout for now. All five starters are available and none leaves enough for a level 1 item. With no other income the universal 168-gold Hammer becomes affordable after 2 payouts for Elf, Orc and Dwarf, 3 for Goblin and 4 for Human. The 210-gold Cloth Vest takes 3, 3 and 5 payouts respectively.
- **Timing.** Five attacks on signup plus three daily refreshes already reach 20 stored attacks. If salary starts at the first refresh, that yields 150 gold by then. Test 750 starting gold as an alternative that lets every race afford a first item by that point.
- **Later check.** When adding equipment, compare personal warrior levels at purchase with item level gates, especially for late recruits. Revisit training XP and assigned stat gains together. Keep the current training numbers provisional.

- **Trainer clarification.** Use a universal, neutral trainer with balanced stats. Starter classes should be favored at level 1, and powerful fresh recruits can challenge higher levels immediately. [Evidence and trial results](training.md#source-evidence-and-first-calibration) support 13 HP as a candidate. The original growth curve is unknown.

- **Training pace.** Strong recruits should progress faster by facing stronger trainers while gaining at most one personal level per session. Test the [bounded XP proposal](training.md#reward-trial). The player is unsure whether training included gear. Compare armed and barehanded training. The source logs do not establish whether gear bonuses applied.

- **Pacing revision.** Use 20 equal-level training wins per warrior level because survivors also earn PvP XP. Target twice the training XP for the entire warrior pool on comparable PvP victories. Surviving attackers split that pool equally. The lord keeps the full lord award. The [shared XP curve](training.md#reward-trial), training ceiling and treatment of low-level recruits in high-level PvP remain proposals.

- **Access to personal level 100.** Players should have a path to 100 without specializing in training. The [20/25/30 trial](training-tiers.md) changes rewards at warrior levels 50 and 75. Preserve PvP sharing when testing other paths.

- **Progression paused for equipment.** Keep the existing experiments and daily credits unchanged. Neither the 20/25/30 trial nor a revised daily allowance is a final rule. Nearest-level targeting and the absence of equipment limit conclusions about attack investment. Test whether personal level requirements make experienced warriors worth retaining before revisiting XP balance.

- **Equipment trading.** Resell normal items for 65% of purchase price rounded down per copy. The [revised study](equipment-trade.md) tests a 20% upgrade threshold and bypassing 25% of the armour bonus when damage type matches. Both percentages remain experimental.
- **Reporting.** For replacement tests show initial gold, cost of the new warrior, equipment spend and unspent gold for both choices. For progression results count lords with at least one qualifying warrior, give the denominator per group and separate lord point allocation from shopping decisions.

- **Personal point allocation.** The [replacement timing study](warrior-catchup.md) crosses five stat allocation strategies and separates them from lord points and purchases. Equipment season controls still use balanced personal allocation.

- **Point correction.** A specialist allocates 5/1/1/1 points in favor of its priority and balanced allocates 2/2/2/2. Warrior gains are flat (+4 HP, +1 otherwise) per player recollection. The earlier simulator used a percentage of the base stat as an experimental assumption. [Replacement timing](warrior-catchup.md), [equipment seasons](equipment-trade.md) and [first item](first-item.md) have been rerun.

- **Season performance.** Report [final standings](standings.md), top and bottom finishes and PvP wins, draws and losses on both sides alongside warrior milestones. Lord XP is the provisional ranking metric. Keep alternative victory rankings available.

- **Expanded investment comparison.** The [17-plan study](standings-expanded.md) keeps 20 balanced lords and five per specialist or two-priority allocation. Report the share of each group reaching the top 10 alongside its number of titles because group sizes differ.

- **Balanced point order.** The [24-order study](standings-orders.md) rotates 20 distinct sequences per world. Every sequence repeats after four points and gets 90 appearances across 108 seasons. Preserve the five-plan and 17-plan studies as separate baselines.

## Tournaments (deferred)

- **Original format.** The player recalls a weekly event where lords registered their warriors for a free-for-all until one warrior remained standing. Later editions grouped entrants into tiers by lord level. The [beginner guide](beginners-guide.md#the-tournament) says the gold entry fee increased with lord level.
- **Original prizes.** The player recalls gold and occasionally a randomly selected [extraordinary item](items-and-equipment.md#special-non-market-item-source). At most one item was awarded per tournament, and the same item never appeared twice in a season. Whether items persisted between seasons is unknown.

### 2026-12-31 · Tournament rules and proposed trials

- Registration enters the lord's entire roster. Each warrior fights individually from full HP, including previously wounded warriors. Preserve racial hatred and normal equipment. Tournament HP and wounds never carry back. No XP. [Training](barehand-training.md) is already barehand.
- Charge one entry fee per lord. Rank **warriors**, not lords, in reverse elimination order. Distribute 80% of fees using an [MTT ladder](tournaments.md); a lord collects all their warriors' prizes. Test scaling the fee by roster size only if larger armies show an advantage.
- Extraordinary items cannot be sold for in-game gold. For a tournament prize trial, draw randomly without replacement across the season, at most one item per tournament. Decide whether brackets share that limit. The drop rate is open. Also consider a separate, much harder acquisition route instead of tournament drops.
- Defer cross-season persistence and possible NFT transfers between accounts. Seasonal non-repetition concerns awards, not ownership limits.
- Compare same-owner targeting from the start against excluding allies until only one lord remains. In the latter variant, filter by ownership before racial priority, then let the remaining warriors fight to a single survivor.
- Compare open entry with the recalled lord-level brackets (1–25, 26–50, above 50). Compare weekly and fortnightly schedules later. The original equipment rules are uncertain. Start trials without extraordinary items; their eligibility in later tournaments remains open.
- First replay identical rosters and seeds across targeting variants. Track each investment plan's share of wins versus entrants (both lords and warriors), attacks received per warrior, race distribution and unresolved fights. Then test brackets, recording how many distinct lords enter each. For repeat-win advantage, replay the same prize holder with ordinary gear versus the extraordinary replacement.

## 2026-12-23 · Apothecary and population

- **Confirmed.** New lords receive 750 gold before purchasing their first warrior. Both sides retain PvP damage, including offline defenders. Training also preserves damage. At zero HP a warrior cannot fight or train. Automatic recovery restores everyone to full HP. See [recovery rules](daily-loop-and-recovery.md).
- **Opening study.** [126 settings](apothecary.md) compared waiting, reviving and full treatment with five players and different NPC populations. With ten active NPCs, 30-minute recovery and revival at two HP per gold, Human Wretch buyers averaged 2.74 attacks with 720 starting gold and 4.985 with 750.
- **Advanced study.** [54 settings](army-healing.md) used 49 level-50 and 29 level-55 armies from three seasons. With 15-minute recovery and full treatment, changing from two to four HP per gold raised mean net PvP gold per session from +50 to +1,097 at level 50 and from −157 to +1,358 at level 55. These are short replays. The underlying seasons still start fights and training at full health.
- **Provisional.** Test one gold per four missing HP, rounded up per warrior, with no revival surcharge and a free reset every 15 minutes. Neither the price nor the interval is approved. MVP 0 retains free manual recovery.
- **Population.** NPCs can initiate attacks against offline players. Explore [game-operated and user-created agents](lord-agents.md). Optional delegation remains a proposal.
- **Resume with** the [next session checklist](next-definitions.md#next-session-suggested-order). Both studies are reproducible via `bun run study:apothecary` and `bun run study:army-healing`. All 37 tests passed, including per-warrior HP checks against detailed V2 logs.

## 2026-12-23 · Timed seasons and corrected training rules

- **Confirmed:** 750 gold before the starter. Follow Iceman: each training point adds one daily session per warrior already owned at investment. No retroactive increases. Compare the original 17 plans only: 20 balanced, five per specialist and five per ordered dual priority. Rank individual lords by cumulative XP.
- **Implemented in studies:** persistent wounds across training, attacks and defenses; separate treatment bills; timed free recovery; habitual logins with up to two retries sharing daily credits and rival locks; adaptive trainer selection. Training gold can depend on XP alone, independently of healing prices.
- **Latest pilot:** `bun run study:balance --curve=fixed --rates` runs 12 seasons (three matched seeds per rate). Balanced won 10 titles, training + attacks two, pure training zero. At 20%, balanced won 3/3 but averaged rank 44.57; training + slots averaged 9.93. [Results](balance-17-rates.json). The rate, timing, healing policy and secret bonus remain experimental.
- **Next:** [validate the corrected baseline](next-definitions.md#next-session-suggested-order). Do not use the retired 20-plan population or earlier recalculated training allowances as the reference.
