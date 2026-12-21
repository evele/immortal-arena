# Newcomer progression · 2026-12-14

This experiment asks whether an account joining later can progress at a comparable pace. It measures account age, not leaderboard position on a common calendar day. Decisions about matchmaking, XP amounts and opponents remain open.

This historical study used ±10. The current simulator defaults to −10 through +15. The commands below reproduce the original window.

## Setup

- Start 100 lords together, or 50 on day 1 and 10 or 5 each following day until 100. Last arrivals join on days 6 and 11 respectively. A shorter sensitivity check stops arrivals after day 3.
- Each cohort is split evenly among the five races. Each lord uses one full-health warrior from the latest unlocked class of that race. Upgrades are immediate and free. This deliberately isolates opponent selection. Real purchasing, wounds, multiple slots, training, inactivity and point spending could change the results.
- Every lord plays daily in shuffled order. All five attacks are available from the first day. Use one reset per day, bank up to 20, and attack each other lord at most once per reset. Recheck the inclusive ±10 level range after each attack. A lord can defend against multiple attackers. A player reaching day 30 continues playing until the last cohort reaches its own day 30.
- V2 resolves every duel. For attacker level L, test 30 × L XP on a win, half on a draw, zero otherwise. Defending gives no XP. Cumulative XP required to reach L + 1 is 150 × L × (L + 1). That makes ten same-level wins per level without overflow. No difficulty multiplier.
- Random selects uniformly among eligible opponents. Nearest prioritizes the smallest absolute level difference and breaks ties randomly. Fallback uses nearest and tests a simulated opponent of the same level and random race once per day at levels 1–3 when no eligible equal or lower rival remains. It consumes one attack. This experiment is separate from training.
- Each main table pools 20 seeded worlds per policy and schedule, seeds 1001–1020. The final five-person cohort represents 100 observations across 20 worlds. Players in a world interact, so small differences are tentative. The shorter check uses 10 worlds, seeds 1001–1010.

## Reproduction

```sh
bun run simulate:population -- 20 --legacy-window
bun run simulate:population -- 20 --fallback --legacy-window
bun run simulate:population -- 10 --three-days --legacy-window
bun test tests
```

Each output line contains one schedule and policy, with a row per join day. Batch 0 means simultaneous arrival. The tables below show percentages for levels reached by the given day of play. The level 1 column measures the share still stuck after 30 days.

## 100-lord schedules

### 100 on day 1

| Policy | Join day | Sample | L2 by day 7 % | L1 at day 30 % | Mean level at 30 | L7 by day 30 % | Mean attacks | Mean substitutes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| random | 1 | 2000 | 81.6 | 2.5 | 7.89 | 65.3 | 150 | 0 |
| nearest | 1 | 2000 | 98.3 | 0.1 | 7.93 | 96.5 | 150 | 0 |
| fallback | 1 | 2000 | 98.5 | 0 | 7.98 | 97.3 | 150 | 0.23 |

### 50 then 10 per day

| Policy | Join day | Sample | L2 by day 7 % | L1 at day 30 % | Mean level at 30 | L7 by day 30 % | Mean attacks | Mean substitutes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| random | 1 | 1000 | 92.6 | 0.1 | 10.24 | 91.2 | 150 | 0 |
| random | 2 | 200 | 86 | 0 | 8.69 | 78 | 150 | 0 |
| random | 3 | 200 | 67 | 2.5 | 6.38 | 46 | 150 | 0 |
| random | 4 | 200 | 41.5 | 5 | 4.54 | 14.5 | 150 | 0 |
| random | 5 | 200 | 28.5 | 12 | 3.6 | 7.5 | 150 | 0 |
| random | 6 | 200 | 16.5 | 16.5 | 2.94 | 0 | 150 | 0 |
| nearest | 1 | 1000 | 99.7 | 0 | 8.03 | 99 | 150 | 0 |
| nearest | 2 | 200 | 99.5 | 0 | 7.96 | 98.5 | 150 | 0 |
| nearest | 3 | 200 | 100 | 0 | 8.02 | 98 | 150 | 0 |
| nearest | 4 | 200 | 100 | 0 | 8.1 | 98.5 | 150 | 0 |
| nearest | 5 | 200 | 98.5 | 0.5 | 7.99 | 94 | 150 | 0 |
| nearest | 6 | 200 | 89.5 | 4.5 | 7.41 | 80 | 150 | 0 |
| fallback | 1 | 1000 | 99.7 | 0 | 8.01 | 99.2 | 150 | 0 |
| fallback | 2 | 200 | 99.5 | 0 | 8.04 | 99.5 | 150 | 0 |
| fallback | 3 | 200 | 100 | 0 | 8.08 | 99 | 150 | 0.01 |
| fallback | 4 | 200 | 99.5 | 0 | 8.07 | 98.5 | 150 | 0.1 |
| fallback | 5 | 200 | 98.5 | 0 | 8.15 | 96.5 | 150 | 0.39 |
| fallback | 6 | 200 | 92.5 | 0 | 7.84 | 87 | 150 | 2.44 |

### 50 then 5 per day

| Policy | Join day | Sample | L2 by day 7 % | L1 at day 30 % | Mean level at 30 | L7 by day 30 % | Mean attacks | Mean substitutes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| random | 1 | 1000 | 90.3 | 0 | 10.5 | 95.3 | 150 | 0 |
| random | 2 | 100 | 76 | 0 | 8.8 | 79 | 150 | 0 |
| random | 3 | 100 | 57 | 0 | 7.09 | 55 | 150 | 0 |
| random | 4 | 100 | 40 | 2 | 5.66 | 34 | 150 | 0 |
| random | 5 | 100 | 29 | 2 | 5.01 | 18 | 150 | 0 |
| random | 6 | 100 | 19 | 1 | 4.17 | 6 | 150 | 0 |
| random | 7 | 100 | 11 | 5 | 3.72 | 3 | 150 | 0 |
| random | 8 | 100 | 16 | 2 | 3.6 | 0 | 150 | 0 |
| random | 9 | 100 | 8 | 6 | 3.08 | 0 | 150 | 0 |
| random | 10 | 100 | 6 | 19 | 2.72 | 1 | 150 | 0 |
| random | 11 | 100 | 3 | 20 | 2.46 | 0 | 150 | 0 |
| nearest | 1 | 1000 | 99.6 | 0 | 8.03 | 98.3 | 150 | 0 |
| nearest | 2 | 100 | 100 | 0 | 8 | 99 | 150 | 0 |
| nearest | 3 | 100 | 99 | 0 | 7.99 | 99 | 150 | 0 |
| nearest | 4 | 100 | 100 | 0 | 8.14 | 99 | 150 | 0 |
| nearest | 5 | 100 | 99 | 0 | 7.91 | 96 | 150 | 0 |
| nearest | 6 | 100 | 100 | 0 | 8.16 | 98 | 150 | 0 |
| nearest | 7 | 100 | 100 | 0 | 8.17 | 99 | 150 | 0 |
| nearest | 8 | 100 | 100 | 0 | 8.17 | 96 | 150 | 0 |
| nearest | 9 | 100 | 99 | 0 | 8.27 | 97 | 150 | 0 |
| nearest | 10 | 100 | 91 | 4 | 7.51 | 77 | 150 | 0 |
| nearest | 11 | 100 | 83 | 7 | 6.78 | 65 | 150 | 0 |
| fallback | 1 | 1000 | 99.6 | 0 | 8.01 | 98.7 | 150 | 0 |
| fallback | 2 | 100 | 100 | 0 | 8.03 | 99 | 150 | 0 |
| fallback | 3 | 100 | 99 | 0 | 7.84 | 100 | 150 | 0 |
| fallback | 4 | 100 | 100 | 0 | 8.13 | 99 | 150 | 0 |
| fallback | 5 | 100 | 99 | 0 | 7.99 | 96 | 150 | 0 |
| fallback | 6 | 100 | 100 | 0 | 8.06 | 99 | 150 | 0.03 |
| fallback | 7 | 100 | 100 | 0 | 8.16 | 99 | 150 | 0.12 |
| fallback | 8 | 100 | 100 | 0 | 8.08 | 94 | 150 | 0.01 |
| fallback | 9 | 100 | 99 | 0 | 8.24 | 96 | 150 | 0.08 |
| fallback | 10 | 100 | 94 | 0 | 7.76 | 84 | 150 | 1.83 |
| fallback | 11 | 100 | 91 | 0 | 7.42 | 73 | 150 | 4.69 |

## Arrivals stop on day 3

### 50 then 10 per day

| Policy | Join day | Sample | L2 by day 7 % | L1 at day 30 % | Mean level at 30 | L7 by day 30 % | Mean attacks | Mean substitutes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| random | 1 | 500 | 86.8 | 0.6 | 8.92 | 77.4 | 150 | 0 |
| random | 2 | 100 | 74 | 6 | 6.38 | 48 | 150 | 0 |
| random | 3 | 100 | 43 | 10 | 4.27 | 20 | 150 | 0 |
| nearest | 1 | 500 | 99.8 | 0 | 8 | 98 | 150 | 0 |
| nearest | 2 | 100 | 98 | 0 | 7.97 | 95 | 150 | 0 |
| nearest | 3 | 100 | 90 | 5 | 7.31 | 83 | 150 | 0 |

### 50 then 5 per day

| Policy | Join day | Sample | L2 by day 7 % | L1 at day 30 % | Mean level at 30 | L7 by day 30 % | Mean attacks | Mean substitutes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| random | 1 | 500 | 85.8 | 0.8 | 8.53 | 72.8 | 150 | 0 |
| random | 2 | 50 | 66 | 2 | 6.12 | 44 | 150 | 0 |
| random | 3 | 50 | 36 | 18 | 3.14 | 6 | 150 | 0 |
| nearest | 1 | 500 | 99.2 | 0 | 8.04 | 96 | 150 | 0 |
| nearest | 2 | 50 | 98 | 0 | 7.8 | 92 | 150 | 0 |
| nearest | 3 | 50 | 78 | 12 | 6.56 | 64 | 150 | 0 |
