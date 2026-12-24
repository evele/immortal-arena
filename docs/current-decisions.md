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
- No maximum lord level has been set. Level 50 is a roster example and level 55 anchors the combat action budget.
- PvP reward difficulty depends only on the difference between defender and attacker lord levels. Army size, warrior stats, equipment and training do not enter the XP or gold calculation.
- On a PvP attack victory, surviving attackers split a separate XP pool equal to the full XP earned by the lord. Fallen warriors receive no XP.
- Lord XP is cumulative. Carry excess XP across level-ups. Both XP required per level and base victory XP increase with level. Exact values remain open.
- The lord owns and manages warriors.
- The lord does not start with a free warrior by default.
- The lord starts with 750 gold and buys the first warrior.
- The first warrior should be chosen by the player, not randomly generated.
- More warrior slots can be purchased or unlocked later.
- Confirmed lord attributes include salary, daily attacks, daily training sessions, and warrior slots.
- Follow the [Iceman guide](iceman-newbie-guide.md#lord-stats): each training point permanently adds one daily session per warrior owned **when the point is spent**. Empty slots do not count. Never revalue previous investments when the roster changes.
- [Simulated lord plans](warrior-catchup.md#point-allocation) allocate eight points per cycle. Each specialist assigns five to its priority and one to each other option. Balanced assigns two to each. Above 25 attacks, bank the first of the two required attack points until the plan next assigns one.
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
- The pure engine and V2 balance pass are complete. Next define progression and the off-chain economy.
- MVP 0 should use the source-derived warrior catalog scale from `docs/warrior-catalog.md` as the balance baseline, not a simplified or rescaled mock scale.

## Gameplay

- Combat is automatic.
- NPC lords can initiate attacks against human lords, including offline players. See the [small-population trial](daily-loop-and-recovery.md#npc-lords).
- Explore both [game-operated NPC agents and user-created agents](lord-agents.md). Model costs will inform deployment. Neither requires a paid AI service for MVP 0.
- Combat is asynchronous guild-vs-guild PvP.
- There are no decisions during combat in the initial design.
- The first UI can present combat as text/log output in classic webgame style.
- Warriors should not die permanently.
- Warriors can be wounded.
- Fatigue is not currently part of the design.
- Daily action limits should exist.
- A lord may initiate PvP against rivals from 10 levels below to 15 levels above, inclusive. Check the current lord levels before each attack.
- New lords start with five PvP attacks per day. The stacking cap and reset schedule remain open.
- Salary should exist, similar to the original.
- Seasons are likely a good fit, but the exact reset/persistence model is undecided.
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
- Wounded warriors can attack, defend and train at current HP. Damage persists after PvP and training. At 0 HP warriors cannot participate until revived. The [automatic recovery reset](daily-loop-and-recovery.md) restores every warrior to full HP, including those at 0 HP.
- Each combat action targets a random living enemy for the MVP.
- Battles end on elimination or at the [action limit](combats/defeat-and-draw-hard-stop.md). V2 uses the [scaled 300-action ceiling](combats/scaled-limit.md) and preserves asymmetric unlocks. For V1, multiply the level-based duel limit by the average starting count of living warriors per side, with a minimum multiplier of one.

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
