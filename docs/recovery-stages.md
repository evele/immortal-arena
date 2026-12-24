# Recovery: matched season comparison

## Follow-up: return visits

`bun run study:activity --logins > docs/login-results.json` runs [four pilot seasons](login-results.json) with 100 day-one lords, seed 1001, shopping rotation 0, equipped training, 750 gold, 4 HP/gold and 15-minute global recovery. Each world uses one policy for all lords. Compare the first two worlds to isolate return visits under full care.

Each lord draws a habitual start time once from a wrapped normal distribution (noon, four-hour standard deviation), with daily jitter of ±30 minutes. Return opportunities occur 2–5 hours apart before midnight. No pending actions means no login. A blocked attack ends that visit. Pending training can be retried even when attacks are exhausted. The daily training budget is fixed before play. All visits share the attack bank and used rivals. The saver pays only on the last available visit, which can be the first for late starters.

Full care with return visits reduced mean expired attacks from 16.22 to 6.34 and missed training from 143.36 to 59.08 per lord. Of 9,000 lord-days, 919 had a second visit and 492 a third. Attack specialists won all four pilot worlds. These are single-seed observations, not a comparison of competing healing policies within one world.

## Five-stage reference

Each of the 54 starting populations runs under five cumulative rulesets, **750 gold before buying the starter in every case**. The reference is a new A run, not the archived standings. Each world contains 100 lords and lasts 90 calendar days. The 27,000 entries are repeated simulations of matched populations, not independent players.

| Stage | Change from previous stage |
|---|---|
| A | Untimed equipment and trading model. Fresh HP for every fight and training session. |
| B | Interleave daily sessions on a clock. No persistent wounds. |
| C | Keep PvP wounds on both sides until the next global 15-minute recovery. Training starts with current HP, cannot use fallen warriors and does not add new wounds. |
| D | Also keep training wounds. No paid healing. |
| E | Allow full treatment at one gold per four missing HP, rounded up separately for each warrior. |

Seeds 1001–1003 × three arrival schedules × three shopping rotations × two training modes. The same 20 lords per investment plan, initial races, join days and purchasing policies are used in each matched set. All stages use the same five plans, balanced warrior stats, revised equipment, fill-first purchases, V2 combat, 50% PvP gold and daily credits. Rank within each world by cumulative lord XP, with shared places for ties.

For B–E, a separate seeded clock assigns daily session starts in ID order during the first hour. Each lord attempts a single training burst, then attacks every five minutes starting immediately, up to the opening attack bank. A skipped attack leaves its credit in the bank, subject to the four-day cap. Failed training opportunities are not reassigned. The clock does not award extra daily credits. Changes to battle outcomes can change later opponent pools, draws from the combat RNG, purchases and progression.

In E, pay for the selected trainee before each session and for attackers before fighting a valid opponent, fallen first. Skip unaffordable treatments. Defenders do not automatically buy healing. `woundedPct` counts fights where the defending roster has at least one injured or fallen warrior. Win rates against wounded and healthy opponents describe different target populations; they do not isolate the effect of defender HP.

## Results

| Stage | Balanced titles | Attack titles | Balanced mean rank | Attack mean rank | Balanced top 10 | Attack top 10 |
|---|---:|---:|---:|---:|---:|---:|
| A | 54 | 0 | 20.12 | 36.02 | 360 | 180 |
| B | 54 | 0 | 19.33 | 35.46 | 358 | 182 |
| C | 6 | 48 | 20.74 | 25.27 | 232 | 308 |
| D | 0 | 54 | 21.30 | 22.28 | 180 | 360 |
| E | 0 | 54 | 56.09 | 12.49 | 0 | 536 |

PvP wound persistence first reverses the title split, before paid healing. In C attack specialists won 30.91% against healthy rosters and 66.96% against wounded ones. Balanced lords still had a better mean rank through D despite losing every D title. E reversed mean ranks too: attack specialists took 536 of 540 top-ten places. The change from D to E tests a full-treatment policy and a tariff together, not the price alone.

## Reproduce

```sh
bun run study:recovery-stages > /tmp/opencode/recovery-750.jsonl
bun run report:recovery-stages < /tmp/opencode/recovery-750.jsonl
```

The report checks the complete matrix, starting gold, lord assignments and purchase policies. The simulation checks XP accounting, gold, equipment limits and attack/defense records. The [interactive standings](recovery-stages.html) show individual ranks and champions; [summary data](recovery-stages.json) includes economy and progression by plan and training mode.
