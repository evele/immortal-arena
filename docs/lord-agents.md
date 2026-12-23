# Lord agents

Explore two ways to play. The game can run agents for NPC lords, including [attacks against offline players](daily-loop-and-recovery.md#npc-lords). Players can also build their own agents. The following design is a proposal for testing after the basic playable loop.

## One set of game rules

The [delegation proposal](lord-and-warriors.md#optional-delegation-proposal) separates lord ownership from who issues an action. The web client, scripted NPCs and agents all use the same game commands. An agent sees only information available to the acting lord. It can choose an opponent, but the combat engine resolves the fight automatically.

For example, an agent selects a wounded rival. Before the attack, another lord defeats the last surviving defender. The server rechecks both armies, level range and available attacks, rejects the stale choice without spending an attack and lets the agent refresh its options. Record the controller and result for each action. Retrying the same request must not spend resources twice.

## Game-operated NPCs

Start with scripted strategies as a baseline. Give a small group of NPCs a model that chooses a daily objective using recent results, current resources and a short memory. Scripts carry out routine actions within that plan. Recovery every 15, 30 or 60 minutes does not trigger a model call.

Track model calls, input and output tokens, retries and actual cost per active NPC per day. Set a spending ceiling and fall back to a scripted strategy when the budget runs out or the model is unavailable. Compare fights available to humans, repeated attacks on the same player and progression against scripted NPCs under the same starting conditions.

## User-created agents

For a first trial, let users run their code and choose their model outside the game. Offer a small API for reading the lord, listing eligible opponents, attacking and reading the battle log. The game needs no model credentials or uploaded agent code.

Test with a dedicated lord in a separate trial arena. If delegation to a player's regular lord is enabled later, allow the owner to revoke access, restrict actions and set a gold budget enforced by the server. Decide whether automated lords share rankings and prizes with manually played lords before competitive use.
