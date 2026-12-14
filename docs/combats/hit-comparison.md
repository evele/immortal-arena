# Hit resolution experiment on V1

Historical comparison before V2 adoption. All four tests use identical V1 stats, defense K = 45, damage rolls, hatred bonuses, action limits and paired seeds within each benchmark. Evasion weights are listed as Agility and Speed respectively.

| Model | Resolution | Weights |
|---|---|---|
| linear | ACDFPIKMN | 2, 0.2 |
| proportional | ACEFPIKMN | 2, 0.2 |
| intermediate | ACEFPIKMN | 1.2, 0.12 |
| weighted | ACEFPIKMN | 0.6, 0.06 |

## Mirror duels

Each side fields one copy of the same class at its unlock level. Racial hatred never applies. Each cell gives observed hit percentage and mean actions per battle over seeds 4001–4500. Hit percentage is total landed hits divided by all actions. A symmetric duel can give equal points to both sides even when most attacks miss.

| Class | Level | Linear | Proportional | Intermediate | Weighted |
|---|---:|---:|---:|---:|---:|
| Elf Slave | 1 | 55.3% / 12.2 | 30.1% / 21.6 | 42.9% / 15.3 | 59.7% / 11.4 |
| Scrawny Goblin | 1 | 53.3% / 19.1 | 23.8% / 41.4 | 34% / 28.8 | 51.6% / 19.7 |
| Human Wretch | 1 | 57.9% / 18 | 43% / 23.5 | 55.7% / 18.6 | 70.1% / 15.1 |
| Wretched Orc | 1 | 57.7% / 8.8 | 30.4% / 16.2 | 43% / 11.5 | 60.3% / 8.5 |
| Dwarf Slave | 1 | 56.3% / 17.4 | 30.4% / 31.2 | 43.1% / 22.1 | 60% / 16.4 |
| Minor Elf | 2 | 46.2% / 11.5 | 18.4% / 28.4 | 27.2% / 19.2 | 43.3% / 12.2 |
| Swamp Goblin | 2 | 52.3% / 17.4 | 24.5% / 36.1 | 35% / 25.2 | 52.6% / 17.3 |
| Human Peasant | 2 | 57.6% / 19.8 | 44.2% / 25.5 | 56.9% / 20 | 71.2% / 16.4 |
| Swamp Orc | 2 | 55.2% / 6.9 | 24.8% / 14.8 | 35.8% / 10.4 | 54.3% / 7 |
| Dwarf Drunkard | 2 | 57.2% / 19.6 | 37% / 29.7 | 50% / 22.4 | 65.7% / 17.4 |
| Wood Elf | 4 | 36.9% / 17.6 | 17.2% / 37.3 | 25.3% / 25.5 | 41.2% / 15.8 |
| Tunnel Goblin | 4 | 42.2% / 13.4 | 21.3% / 26.1 | 31.5% / 17.8 | 48.5% / 11.9 |
| Human Thug | 4 | 51.6% / 24.4 | 33.1% / 37.4 | 46.1% / 27 | 62.5% / 20.4 |
| Orc Bruiser | 4 | 53.2% / 10.2 | 31.1% / 17 | 43.4% / 12.2 | 61% / 9.1 |
| Dwarf Miner | 4 | 54.6% / 16.1 | 36.8% / 23.5 | 50% / 17.6 | 65.5% / 13.7 |
| Elf Scout | 7 | 30.2% / 18.7 | 19.7% / 28.4 | 29.4% / 19.1 | 45.7% / 12.6 |
| Cave Goblin | 7 | 33.8% / 17.7 | 23.5% / 25.3 | 33.8% / 17.7 | 51.9% / 11.9 |
| Human Fighter | 7 | 53.3% / 24.6 | 42.2% / 30.6 | 54.8% / 24 | 69.5% / 19.2 |
| Orc Thug | 7 | 52.1% / 8.5 | 30.4% / 14.2 | 43% / 10.2 | 60.2% / 7.5 |
| Dwarf Fighter | 8 | 53.2% / 23.7 | 40.3% / 30.9 | 53.3% / 23.7 | 68.3% / 18.8 |
| Elf Warrior | 12 | 9.9% / 86.9 | 18.5% / 48.2 | 26.9% / 33.3 | 43.2% / 20.9 |
| Dark Goblin | 12 | 25.3% / 30.9 | 26.8% / 29.3 | 38% / 20.8 | 56% / 14.4 |
| Man At Arms | 12 | 37.5% / 39.9 | 34.4% / 43.3 | 47.6% / 31.6 | 63.8% / 24.3 |
| Orc Fighter | 12 | 37.2% / 12 | 26.3% / 16.6 | 37.5% / 11.9 | 56.4% / 8.1 |
| Dwarf Defender | 14 | 51.3% / 28.4 | 41.4% / 34.8 | 54.3% / 26.9 | 69.3% / 21.5 |
| Rune Elf | 20 | 9.9% / 108.4 | 17.8% / 62.2 | 26.1% / 42.4 | 42% / 26.9 |
| Rune Goblin | 20 | 9.8% / 96 | 22.1% / 43.9 | 32.1% / 30.5 | 49.2% / 20.5 |
| Human Knight | 20 | 27.9% / 54.3 | 35.5% / 43.3 | 48.8% / 31.9 | 64.6% / 24.7 |
| Orc Warrior | 20 | 32.2% / 17.6 | 30.1% / 18.7 | 42.3% / 13.5 | 59.6% / 10 |
| Rune Dwarf | 25 | 42.5% / 48.7 | 40.4% / 51.4 | 53.4% / 39 | 69% / 30.6 |
| Elf Ranger | 30 | 9.9% / 88.4 | 17.8% / 50.1 | 26.3% / 34.2 | 42.1% / 21.7 |
| Black Goblin | 30 | 9.9% / 106.7 | 24.4% / 44.5 | 34.3% / 31.6 | 52.2% / 21.2 |
| Human Noble | 30 | 21.2% / 96.5 | 37.1% / 55.9 | 50.2% / 41.5 | 66.1% / 32.1 |
| Black Orc | 30 | 15.7% / 37.7 | 29.4% / 20.3 | 41.2% / 14.6 | 58.8% / 10.6 |
| Dwarf Lord | 35 | 33% / 80.4 | 39.8% / 67.8 | 53.1% / 50.6 | 69% / 39.6 |
| Elf Lord | 45 | 9.9% / 140.6 | 16.6% / 85.4 | 24.4% / 58.9 | 39.2% / 37.4 |
| Goblin Lord | 45 | 10% / 129.7 | 24.4% / 54.2 | 34.7% / 38.5 | 52.4% / 26 |
| Orc Warlord | 45 | 9.9% / 66.9 | 29.4% / 23.2 | 41.3% / 16.5 | 58.2% / 12.2 |
| Human Assassin | 50 | 10% / 220.9 | 37.2% / 61.7 | 50.3% / 45.9 | 66.2% / 35.6 |
| Dwarf Berserker | 55 | 30% / 112.3 | 41.6% / 81.7 | 54.7% / 62.5 | 70.8% / 49 |

## Mixed armies

Use the [paired team setup](catalog-balance-v1.md#action-limit-validation). Hit rates and mean actions describe full battles under the proportional army size limit. The last column separately estimates draws under a 300-action hard stop. A kill on action 300 counts as a win.

| Size | Model | Lord level | Games | Hit % | Mean actions | Draw % at 300 |
|---|---|---:|---:|---:|---:|---:|
| 3v3 | linear | 45 | 4800 | 17.9 | 260 | 27.50 |
| 3v3 | linear | 50 | 7200 | 16.3 | 324 | 57.31 |
| 3v3 | linear | 55 | 8400 | 16.6 | 362 | 74.71 |
| 3v3 | proportional | 45 | 4800 | 35.6 | 128 | 0.00 |
| 3v3 | proportional | 50 | 7200 | 35.5 | 136 | 0.00 |
| 3v3 | proportional | 55 | 8400 | 36.1 | 153 | 0.00 |
| 3v3 | intermediate | 45 | 4800 | 47.2 | 96 | 0.00 |
| 3v3 | intermediate | 50 | 7200 | 47.2 | 103 | 0.00 |
| 3v3 | intermediate | 55 | 8400 | 47.8 | 116 | 0.00 |
| 3v3 | weighted | 45 | 4800 | 63.7 | 70 | 0.00 |
| 3v3 | weighted | 50 | 7200 | 63.9 | 76 | 0.00 |
| 3v3 | weighted | 55 | 8400 | 64.3 | 86 | 0.00 |
| 7v7 | linear | 45 | 2100 | 18.0 | 621 | 100.00 |
| 7v7 | linear | 50 | 2700 | 16.0 | 784 | 100.00 |
| 7v7 | linear | 55 | 3000 | 16.3 | 894 | 100.00 |
| 7v7 | proportional | 45 | 2100 | 35.5 | 308 | 55.71 |
| 7v7 | proportional | 50 | 2700 | 35.2 | 326 | 72.59 |
| 7v7 | proportional | 55 | 3000 | 36.1 | 362 | 90.80 |
| 7v7 | intermediate | 45 | 2100 | 46.6 | 234 | 1.24 |
| 7v7 | intermediate | 50 | 2700 | 46.5 | 247 | 4.37 |
| 7v7 | intermediate | 55 | 3000 | 47.4 | 276 | 23.27 |
| 7v7 | weighted | 45 | 2100 | 63.3 | 170 | 0.00 |
| 7v7 | weighted | 50 | 2700 | 63.2 | 181 | 0.00 |
| 7v7 | weighted | 55 | 3000 | 63.9 | 204 | 0.00 |

## Cross-race points

Equal weight per unlock group with seeds 2001–3000 in each orientation. The intermediate model shortens late battles, but Dwarf and Elf move well outside the 45–55% target. Keep this a candidate for further tuning.

| Model | Elf | Dwarf | Orc | Human | Goblin |
|---|---:|---:|---:|---:|---:|
| linear | 52.7% | 53.9% | 46.5% | 49.7% | 47.2% |
| proportional | 40.8% | 63.4% | 46.5% | 52.7% | 46.6% |
| intermediate | 37.7% | 67.2% | 48.9% | 51.6% | 44.6% |
| weighted | 34.3% | 70.7% | 53.8% | 49.5% | 41.7% |

## Reproduction

```sh
bun run analyze:mirrors -- --balance-v1
bun run analyze:mixed -- --balance-v1 --compare-hits
bun run analyze:mixed -- --balance-v1 --compare-hits --seven
bun run analyze:races -- --balance-v1 --model ACDFPIKMN --mode group --seeds 1000 --start 2001 --summary-only
bun run analyze:races -- --balance-v1 --model ACEFPIKMN --mode group --seeds 1000 --start 2001 --summary-only --agility-evasion-rate 1.2 --speed-evasion-rate 0.12
```

Repeat the final command with each pair of proportional weights in the first table.
