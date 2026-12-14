# Combat Model: Defeat And Draw With Hard Stop

This model defines defeat at `0` HP and ends unresolved battles immediately when a level- and army-size-dependent action limit is reached.

## Status

Active in the V1 balance simulations (K).

## Action Limit

V2 uses the [scaled limit with a 300-action ceiling](scaled-limit.md). The following formula applies to V1 and legacy runs.

```text
duelLimit = 100 + max(0, (attackerLordLevel + defenderLordLevel - 2) * 2)
actionLimit = duelLimit * max(1, startingFighters / 2)
```

Count both sides once before the first tick. Wounded warriors with positive HP count, defeated warriors do not. Later defeats leave the limit unchanged. Missing lord levels default to 1.

At level 1 a duel allows 100 actions. With both lords at level 50 a duel allows 296, a 3v3 allows 888, a 6v7 allows 1,924 and a 7v7 allows 2,072. See [mixed army results](catalog-balance-v1.md#action-limit-validation).

## Rules

1. A warrior is defeated when current HP reaches `0` or below.
2. Defeated warrior HP is clamped to `0`.
3. A defeated warrior cannot act, accumulate initiative, or be selected as a target.
4. If a warrior is defeated before its same-tick action resolves, it loses that action.
5. If one side has no living warriors after an action resolves, the battle ends immediately in victory or defeat.
6. Count every resolved attack attempt as one combat action, including misses and `0 damage` hits.
7. If the resolved action reaches the action limit and neither side has been eliminated, the battle ends immediately as a draw.
8. Under this model, the battle stops exactly at the action limit even if other warriors were already eligible to act in the same tick.
9. `Perished` is log language only. It means defeated in that battle, not permanently dead.

## Notes

- This model keeps the action cap exact and easy to test.
- It can cut a tick short when the draw limit is reached.
- Victory or defeat always overrides draw if the limiting action also eliminates the last living warrior on one side.
