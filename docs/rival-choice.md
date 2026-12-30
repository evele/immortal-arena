# Choosing opponents

This historical trial used uniform targeting within battles. See the [hatred priority comparison](hatred-priority.md) for the updated results.

This trial measures the effect of player behaviour under the [barehand rules](barehand-training.md). The targeting weights belong to the simulator only.

Each season mixes 80 players of each profile. They follow the same attack limits and pick uniformly among tied candidates. With gap equal to opponent level minus attacker level, the lowest score wins.

| Profile | Score |
|---|---|
| Neutral | Distance from gap 0 |
| Lower | Distance from gap −1 |
| Higher | Distance from gap +1 |
| Repeat | Neutral score minus 1.5 for a previous win |
| Strategic | Neutral score adjusted for the last result and racial matchup |

The strategic player subtracts 1.5 for a win and adds 1.5 for a loss. Count favourable and unfavourable racial pairings between the player's own roster and the last observed enemy participants. Subtract 2 for a net advantage or add 2 for a net disadvantage. No adjustment for an even matchup. Unknown rivals receive the neutral score.

Only outgoing fights update personal notes, including losses and draws. Record the races present at the start of combat, excluding warriors already at zero HP. Notes survive resets and can go stale. Candidate selection has no access to current enemy races, equipment or individual stats. The arena checks whether at least one defender can fight.

## Comparison

Two seeds × three arrival schedules × five rotations give 30 mixed seasons of 400 lords. Each lord tries each profile once per seed and schedule. Each profile has 16 balanced players and four per other plan per season. Healing policies rotate at a different rate and have equal representation per profile over the full trial.

[Results by profile and investment plan](rival-choice.json) use total wins and total lord XP divided by all initiated attacks, including draws and losses. Mean rank uses final XP, with 1 being best. The byPlan arrays follow the profile order above. Repeated seeds and interactions between players limit generalization.

## Reproduction

```sh
bun run study:balance --competing --population=400 --pilot --targeting | bun scripts/report-targeting.ts > /tmp/rival-choice.json
```
