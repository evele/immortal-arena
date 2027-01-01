# Current Decisions

This document records decisions made during early design discussion.

## Product Direction

- Immortal Arena should be strongly inspired by BloodArena.
- It should not be a pure clone; some experience redesign is expected to take advantage of blockchain.
- The first implementation target is a playable off-chain web prototype.
- The MVP should include all basic mechanics functioning.
- The game should be designed web2-first but web3-ready, so a later chain integration improves ownership/settlement without driving the initial gameplay architecture.

## Player Identity

- The player is currently called a lord.
- The lord may overlap conceptually with the original BloodArena guild, but the current product language uses lord.
- A lord can be created automatically when the player starts; if wallet login is added, first wallet connection can trigger lord creation.
- Lord names should be globally unique.
- Lord name changes may be allowed, but this is undecided.
- No maximum lord level has been set. Level 50 is a roster example and the combat action budget scales through average lord level 70.
- A lord can attack each opposing lord at most once per reset, even after exhausting all eligible opponents.
- PvP reward difficulty depends only on the difference between defender and attacker lord levels. Cap the XP penalty at 50% for opponents five or more levels below the attacker. Gold follows awarded XP. Army size, warrior stats, equipment and training do not enter the XP or gold calculation.
- On a PvP win or draw, surviving attackers split a separate pool equal to the XP awarded to the attacking lord. A draw uses half the victory rate before rounding. Fallen warriors and defenders receive no XP.
- Lord XP is cumulative. Carry excess XP across level-ups. Use quadratic 10–20 progression for lords. At level L, the XP needed to advance is `30 × L × round(10 + 10 × ((L − 1) / 49)²)`. The formula continues above level 50. Level 55 requires 708,300 cumulative XP. Warrior leveling is independent.
- The lord owns and manages warriors.
- The lord does not start with a free warrior by default.
- The lord starts with 750 gold and buys the first warrior.
- The first warrior should be chosen by the player, not randomly generated.
- A lord starts with one warrior slot. Each lord point invested in army capacity adds one slot. Players decide how many slots to fill.
- Confirmed lord attributes include salary, attacks per reset, training sessions per reset, and warrior slots.
- Follow the [Iceman guide](iceman-newbie-guide.md#lord-stats): each training point permanently adds one session per reset per warrior owned **when the point is spent**. Empty slots do not count. Never revalue previous investments when the roster changes.
- Training credits are shared across the roster. A per-warrior daily limit is [experimental](training.md#daily-limit-pilot).
- The [progressive training fatigue study](training.md#zero-floor-and-training-styles) uses a 0% floor and a loss of one percentage point per attempt after ten. At zero, rest until the next game day without spending a credit. The study compares specialist, balanced and efficient bots.
- Warrior XP costs are quadratic from level 1: `300 + 135(L−1) + (L−1)²` to advance from personal level L. Training and PvP contribute to the same cumulative XP. Lord progression is separate. [Level 100](training.md#level-100-calibration) is a rare milestone, not a cap: aim for around 0.1% of recruits, below 1%.
- [Simulated lord plans](warrior-catchup.md#point-allocation) allocate eight points per cycle. Each specialist assigns five to its priority and one to each other option. Balanced assigns two to each. Every lord point spent on attacks increases the allowance by one per reset, including at and above 25.
- Personal warrior points add 4 HP or 1 Damage, Defense, Accuracy, Agility or Speed. Equipment applies after flat gains. These increments follow player recollection pending original evidence.
- Additional lord/account concepts such as fame, legacy, season score, or honor are desirable but not yet designed.

## Blockchain

- The initial playable prototype should be off-chain and chain-agnostic.
- The account and its warriors are the main things the player should eventually own through web3 integration.
- Warriors can start as off-chain game entities with stable global IDs, with NFT or equivalent ownership added later.
- Equipment may become NFTs, but this is undecided.
- A token should be avoided initially.
- In-game currency should stay off-chain initially.
- Combat should remain off-chain initially, especially because it needs randomness and on-chain execution may be expensive.
- Keep ownership, identity, and settlement boundaries separate enough that a future backend can target EVM, Solana, Starknet/Cairo, or another chain.
- Local blockchain development can use Anvil if an EVM integration is chosen later.
- Possible future target chains include Sonic, Gnosis, Starknet, Immutable, Solana, or another low-cost/gasless chain; do not choose the chain before the gameplay prototype proves useful.
- Whether warrior NFTs are transferable from day one is undecided.

## Implementation Strategy

- Build the first vertical slice as a functional web2 game: lord identity, gold, warrior purchase, market, combat, battle logs, wounds, and progression can all live in normal application storage.
- Use `docs/mvp-0-vertical-slice.md` as the implementation target for the first playable slice.
- Use `docs/next-definitions.md` to drive the next design pass before heavy implementation.
- Do not build a multi-chain abstraction framework up front.
- Do keep global IDs for lords, warriors, battles, and seasons so later on-chain ownership or commitments can reference existing game objects.
- Keep ownership separate from mutable gameplay stats so warrior ownership can move on-chain later without rewriting combat.
- Keep core game logic independent from storage and chain APIs.

## Technical Direction

- Frontend preference is Vue, not React.
- Runtime/backend preference is Bun where practical.
- SQLite is acceptable for the first off-chain prototype.
- Vitest is likely acceptable for tests, especially pure game logic tests.
- ORM/query layer is undecided; do not add one by default without explaining why SQL-first is insufficient.
- The pure engine and V2 balance pass are complete. The season simulator covers progression and the off-chain economy. See the [handoff](next-definitions.md#progress-and-handoff).
- MVP 0 should use the source-derived warrior catalog scale from `docs/warrior-catalog.md` as the balance baseline, not a simplified or rescaled mock scale.

## Gameplay

- Combat is automatic.
- [Tournament study](tournaments.md) outside MVP 0: one registration fee per lord, a separate finish for every warrior, and 80% of fees distributed on an MTT ladder. A lord can collect multiple prizes. Tournament damage does not persist and awards no XP.
- The original game had no NPC lords. The [human-only study](small-populations.md) measured opponent shortages at 10–100 players. The [active NPC scenario](daily-loop-and-recovery.md#npc-lords) remains an option for later study.
- Explore both [game-operated NPC agents and user-created agents](lord-agents.md). Model costs will inform deployment. Neither requires a paid AI service for MVP 0.
- Combat is asynchronous lord-vs-lord PvP.
- There are no decisions during combat in the initial design.
- The first UI can present combat as text/log output in classic webgame style.
- Warriors should not die permanently.
- Warriors can be wounded.
- Fatigue is not currently part of the design.
- Attack and training limits apply per reset.
- A lord may initiate PvP against rivals from 10 levels below to 15 levels above, inclusive. Check the current lord levels before each attack.
- Inactive lords remain in the arena indefinitely. The usual PvP eligibility rules still apply.
- For now, defenders see only the total number of incoming attacks and counts of defensive wins, losses and draws. Keep attacker identities and individual battle logs private.
- Seasons run for 90 days with global resets every 12 hours. Each reset pays salary, replenishes attacks and training and clears the list of opponents already attacked. The [12-hour pilot](reset-12h.md) predates the current carryover rule.
- Rank by cumulative lord XP for the season, then by descending PvP KDA `(wins + draws) / losses` across attacks and defenses. An undefeated lord with at least one fight ranks above any finite ratio at equal XP. No fights count as zero. Equal XP and KDA share a place. All other leaderboards are informational.
- Base grants are five attacks and five training sessions per reset. Each balance independently caps at six current grants, including the latest grant. Only overflow expires. At base rates this allows 30 attacks and 30 sessions. Unused training survives a missed visit or a wound.
- Salary starts at 50 gold per reset and each salary point adds 50. PvP gold is 50% of awarded lord XP. Training wins pay 20% of earned XP. Equipment resale returns 65% of purchase price.
- Free recovery restores all HP every 15 minutes. The Apothecary charges one gold per two missing HP, rounded up per warrior. If the lord cannot afford the entire “Heal all” order, no warrior recovers HP and no gold is spent. The lord can still pay for individual treatments in full.
- On a training draw, the warrior earns half the XP of a win, rounded down. The lord receives no gold or XP.
- Carryover between seasons remains open.
- The MVP races are Human, Orc, Elf, Dwarf, and Goblin.
- Undead is not planned for now.
- The original racial hatred cycle should be preserved.
- Racial hatred should grant a damage bonus against the hated race for the MVP.
- Warriors should not have random base stats.
- Warriors should not use rarity as the primary hierarchy.
- Warrior hierarchy should come from classes/tiers available in the market as the lord level advances.
- Example: higher lord levels unlock stronger Orc classes with better base stats.
- The source catalog's asymmetric class unlocks are intentional and should be preserved unless a later explicit design decision changes them.
- Combat uses all available warriors from each side, not 1v1.
- All living warriors in the battle actively participate; they build initiative and can act while not defeated.
- [Barehand training](barehand-training.md) uses current HP, base stats and permanent upgrades. Ignore weapon, armour and enchanted item bonuses automatically. Gear stays assigned and applies in PvP.
- Wounded warriors can attack, defend and train at current HP. Damage persists after PvP and training. At 0 HP warriors cannot participate until revived. The [automatic recovery reset](daily-loop-and-recovery.md) restores every warrior to full HP, including those at 0 HP.
- Prioritize living enemies of the hated race, falling back to all living enemies. After a miss or zero damage, skip that warrior’s previous target for one action if another candidate exists in this pool. Choose uniformly among the remaining candidates.
- Battles end on elimination or at the [action limit](combats/defeat-and-draw-hard-stop.md). V2 uses the [scaled 350-action ceiling](combats/scaled-limit.md) and preserves asymmetric unlocks. For V1, multiply the level-based duel limit by the average starting count of living warriors per side, with a minimum multiplier of one.

- Combat should use the original stats: HP, Damage, Defense, Accuracy, Agility, and Speed.
- No extra stats such as Luck, Morale, or Stamina should be added for now.
- Accuracy affects hit chance.
- Agility helps avoid hits.
- Defense reduces or absorbs incoming damage for the MVP.
- There is no per-hit minimum damage floor for now; Defense can reduce an attack to zero damage.
- Armor chip is disabled in V2.
- Combat should use a tick-based initiative model driven by Speed.
- Initiative uses direct accumulation. In Model 1, each tick, each active warrior adds Speed to initiative; at `300` initiative, the warrior acts and `300` is subtracted from initiative.
- Model 1 allows at most one attack action per warrior per tick, even if overflow remains above the threshold.
- If multiple warriors are eligible to act after the same tick, action order is highest current initiative first, then highest Speed, then random if still tied.
- Ticks are internal math only; combat events and battle log entries are produced by actions.
- Battle logs should support misses, zero-damage hits, full armor absorption, remaining HP, wins, losses, and ties.
- Combat formulas should remain somewhat hidden/old-school.
- The approved [V2 rules](stats-and-formulas.md) use ACEFPIKMN, proportional Defense with K = 45, evasion of 1.2 × Agility + 0.12 × Speed, +25 hit chance points and ×1.25 damage against the hated race.
- [Balance V2](combats/catalog-balance-v2.md) and the [scaled limit](combats/scaled-limit.md) are approved for unequipped warriors. Preserve costs and asymmetric unlocks, including the weaker intervals before Dwarf upgrades. Target 45–55% average points per race across equivalent unlock groups. Reserve 48–52% for later tuning.

## MVP

- The MVP should be playable.
- Wallet login is useful but no longer required for the first off-chain prototype.
- Blockchain and Anvil are not required for the first off-chain prototype.
- The MVP can avoid some secondary systems initially if needed.
- The MVP should probably start with PvP asynchronous battles.
- Whether market, equipment, training, resets, and seasons are all required in the first MVP remains open.
- Free-to-play access is likely desirable, but not decided.
