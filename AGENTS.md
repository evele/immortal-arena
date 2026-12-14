# Agent Notes

## Repo State
- The pure combat engine is in `src/combat`. Use Bun, `bun test tests` and the simulation scripts in `package.json`. The playable web app remains pending.
- `docs/immortal-arena.code-workspace` only opens the repo root and adds no project settings.

## Design Source Priority
- Treat `docs/current-decisions.md`, `docs/next-definitions.md`, `docs/mvp-0-vertical-slice.md`, `docs/mvp-scope.md`, `docs/lord-and-warriors.md`, and `docs/combat-and-progression.md` as the current product direction.
- Treat `docs/guide.md`, `docs/iceman-newbie-guide.md`, and `docs/original-game-analysis.md` as BloodArena source material; if they conflict with current-direction docs, follow the current-direction docs.
- `docs/open-questions.md` and `docs/questions-for-tomorrow.md` are unresolved backlog, not implementation commitments.

## Current MVP Constraints
- First target is a playable off-chain web prototype; wallet login, Anvil, and contracts are not required for the first vertical slice.
- Current technical preference is Vue + Bun + SQLite + Vitest; ORM/query layer is undecided and should not be added by default.
- Player identity is a `lord`, not a guild in product language; a lord starts with gold and buys the first warrior rather than receiving a free/random warrior.
- Warriors can start as off-chain game entities with stable global IDs; NFT or equivalent ownership is a later integration goal.
- Keep ownership separate from mutable gameplay stats so later chain integration does not rewrite combat.
- Avoid adding a game token initially; in-game gold probably stays off-chain at the start.
- MVP races are Human, Orc, Elf, Dwarf, and Goblin; Undead is not planned for now.
- Preserve Orc -> Human -> Goblin -> Elf -> Dwarf -> Orc. V2 grants +25 hit chance points and ×1.25 damage against the hated race.
- Warriors use HP, Damage, Defense, Accuracy, Agility, and Speed only; do not add Luck, Morale, Stamina, random base stats, or rarity-first hierarchy.

## Combat Rules To Preserve
- Combat is automatic asynchronous lord-vs-lord PvP using all available warriors, not 1v1 and not player-controlled during battle.
- Initiative is tick-based. In Combat Model 1, each active warrior adds Speed each tick, acts at 300 initiative, subtracts 300 after acting, keeps overflow, and can attack at most once per tick.
- Same-tick action order is highest current initiative, then highest Speed, then random.
- MVP target selection is random among living enemies; wounded warriors can defend; warriors do not die permanently; fatigue is not currently a mechanic.
- V2 uses proportional hit chance and Defense (K = 45), no damage floor and no armor chip. See `docs/stats-and-formulas.md` and `buildV2Model()`.
- V2 ends on elimination or at the scaled action limit, capped at 300. See `docs/combats/scaled-limit.md`.
- Battle logs should be text-first and support misses, zero-damage hits, full armor absorption, remaining HP, wins, losses, and ties.

## Blockchain And Randomness
- Combat can remain off-chain initially because randomness is unresolved and on-chain execution may be expensive.
- If a random mechanic affects future on-chain state, mark whether it is MVP-only off-chain randomness or needs later verification.
- Do not build a multi-chain abstraction framework up front; keep IDs, ownership boundaries, and pure game logic clean enough to integrate EVM, Solana, Starknet/Cairo, or another chain later.
