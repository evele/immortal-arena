# MVP 0 Vertical Slice

MVP 0 is a playable off-chain web prototype. Its job is to prove the core loop before wallet, contracts, NFTs, or chain choice.

## Goal

- Create a lord.
- Receive starting gold.
- Buy one chosen warrior from the market.
- Attack another lord.
- Resolve automatic combat.
- Show a text battle log.
- Persist rewards, wounds, and progression.

## Non-Goals

- No wallet login requirement.
- No Anvil, contracts, NFTs, or chain adapter.
- No multi-chain abstraction framework.
- No equipment.
- No training.
- No seasons.
- No marketplace between players.
- No tokenized currency.
- No on-chain randomness.

## First-Run Flow

- Player enters a globally unique lord name.
- The app creates an off-chain lord record.
- New lord starts with 750 gold, enough to buy one level 1 starter warrior from `docs/warrior-catalog.md`.
- New lord has no free warrior.
- Player buys exactly one first warrior from the market.
- The market offers one starter class per MVP race.
- After buying a warrior, the player can attack seeded demo lords or other created lords.

## MVP 0 Screens

- Lord profile: name, level, XP, gold, attacks remaining, warrior slots, battle record.
- Market: starter warriors by race, cost, and visible stats.
- Warriors: owned warriors, current HP, level, XP, wounds, stats.
- Arena: list attackable lords by name and lord level. Keep enemy lineups and warrior stats out of the arena response.
- For now, defenders see only the total number of incoming attacks and counts of defensive wins, losses and draws. Do not expose attacker identities or individual battle reports.
- For the attacker, combat reveals the warriors encountered through the battle log. Keep internal combatant snapshots private. Past encounters may be outdated.
- Attacker’s battle result: outcome, rewards, HP changes, and full text log.

## Minimal Data Model

- `Lord`: stable global ID, name, gold, level, XP, daily attacks, max daily attacks, warrior slots, win/loss/tie counts.
- `Warrior`: stable global ID, owner lord ID, name, race, class, level, XP, max HP, current HP, Damage, Defense, Accuracy, Agility, Speed.
- `MarketWarriorTemplate`: stable ID, race, class, cost, base stats, unlock lord level.
- `Battle`: stable global ID, attacker lord ID, defender lord ID, seed, combatant snapshots, outcome, rewards, log entries, created time.

Keep warrior ownership separate from mutable stats even while both live in normal application storage.

## Starter Market

MVP 0 uses the approved [V2 starter stats](combats/catalog-balance-v2.md). Earlier simplified starter numbers were mock placeholders and should not be implemented.

| Race | Class | Price | HP | Damage | Defense | Accuracy | Agility | Speed |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Elf | Elf Slave | 630 | 12 | 4 | 2 | 4 | 4 | 4 |
| Goblin | Scrawny Goblin | 660 | 12 | 3 | 2 | 3 | 4 | 7 |
| Human | Human Wretch | 720 | 18 | 4 | 4 | 5 | 3 | 3 |
| Orc | Wretched Orc | 630 | 21 | 8 | 2 | 2 | 2 | 2 |
| Dwarf | Dwarf Slave | 630 | 17 | 5 | 5 | 3 | 3 | 3 |

## Combat Rules

- Use all available warriors on both sides.
- A warrior is available if current HP is above `0`.
- Wounded warriors with current HP above `0` can attack and defend.
- Combat uses tick-based initiative from `docs/combat-and-progression.md` and `combats/turn-frequency-overflow.md`.
- Prioritize living enemies of the hated race, falling back to all living enemies. After a miss or zero damage, skip that warrior’s previous target for one action if another candidate exists in this pool. Choose uniformly among the remaining candidates. See [targeting](combats/targeting-random-uniform.md).
- Battle ends when one side has no living warriors or at the [action limit based on lord levels and starting army sizes](combats/scaled-limit.md).
- Same-tick action order: highest current initiative, then highest Speed, then seeded random.
- Race hatred cycle: Orc -> Human -> Goblin -> Elf -> Dwarf -> Orc.
- Exact hit, damage, Defense, and racial hatred formulas are defined in `docs/stats-and-formulas.md`.
- MVP 0 formulas should preserve the source-example behavior documented in `docs/combat-and-progression.md`.
- There is no per-hit minimum damage floor. Armor chip is disabled for the current Defense balance iteration.
- Randomness must use the battle seed so a battle can be replayed deterministically.

## Battle Logs

Each battle should log text events for:

- Initiative actions, not every tick.
- Misses.
- Normal hits.
- Zero-damage hits.
- Full armor absorption.
- Remaining HP after damage.
- Source-style defeat language such as `perished`, without permanent warrior death.
- Victory, defeat, and tie.
- Rewards applied.

## Rewards And Progression

- Winner receives lord XP and gold according to the MVP economy rules.
- On a PvP win or draw, surviving attackers split a separate pool equal to the XP awarded to the attacking lord. A draw uses half the victory rate before rounding. Fallen warriors and defenders receive no XP.
- Draw rewards are defined by the MVP economy rules.
- Defeat gives no MVP 0 reward.
- Lord and warrior level curves are defined by the MVP progression rules.
- Stat point assignment is out of MVP 0; level increases can be recorded without spending points.

## Wounds And Recovery

- Battle damage persists to warrior current HP after combat.
- Defeated warriors remain at `0` HP after battle.
- Defeat may be described as `perished` in logs, but warriors do not die permanently.
- MVP 0 includes a simple off-chain `Recover` action that restores a lord's warriors to max HP for free.
- Paid healing, timed healing, Apothecary, and salary interaction are later design work.

## Daily Attacks

- New lords start with `5` available attacks and an initial daily allowance of `5`.
- A lord may initiate PvP against rivals from 10 levels below to 15 levels above, inclusive. Check the current lord levels before each attack.
- Inactive lords remain in the arena indefinitely. The usual PvP eligibility rules still apply.
- Each attack consumes `1` daily attack.
- MVP 0 can include a manual demo reset that restores daily attacks to max.
- Real scheduled resets, attack stacking, salary payout, and training session resets are later design work.

## Seeded Demo Data

- Include at least three seeded demo lords with one starter warrior each.
- Seeded lords are normal lord records flagged as demo content.
- Demo lords exist only to make the arena playable before multiple real players exist.

## Implementation Guardrails

- Keep combat as pure game logic independent of UI, storage, and chain APIs.
- Persist battle snapshots so old logs remain explainable after warrior stats change.
- Do not expose exact formulas in player-facing UI unless a later design decision changes formula transparency.
- Do not add extra stats, rarity tiers, permanent death, fatigue, or player combat decisions.
