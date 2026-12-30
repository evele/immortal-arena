# Wounds and recovery

## Reset and carryover

A 90-day season has 180 global 12-hour windows. At each reset, pay salary, clear the per-rival lock and add each allowance to its own balance up to six times its current size. The six grants include the current window. An absent lord still receives credits. Spending a point changes future grants and the cap without retroactive credits. Training that could not run remains available. Reports count only overflow as expired, separately from the balance at season end.

## Combat and training

After PvP, both armies keep their exact remaining HP, including offline defenders. A warrior ending at 10 HP starts the next fight at 10 HP unless healed. A warrior at 0 HP remains owned but cannot attack, defend or train until revived.

Check both armies when resolving an attack. One living warrior on each side is enough. If A defeats every warrior of B, C cannot attack B until at least one warrior recovers. If B has a single wounded survivor, C can attack and that survivor defends alone.

Training starts at current HP and all damage persists, regardless of the result. A warrior who enters at 20/30 HP and finishes at 5/30 HP keeps 5/30 HP. A warrior reduced to 0 HP during training must revive before fighting or training again.

## Recovery options

The [MVP 0 prototype](mvp-0-vertical-slice.md#wounds-and-recovery) uses free manual recovery. For the economy study, model the choice between paying the Apothecary to restore full HP now and waiting for automatic recovery.

The healing cost depends directly on remaining HP. The same rule applies to every warrior. The confirmed rate is 2 HP per gold, rounded up per warrior. If the lord cannot afford the entire “Heal all” order, no warrior recovers HP and no gold is spent. The lord can still pay for individual treatments in full.

See the [opening study](apothecary.md) for experimental prices, starting balances and reset intervals.
The [90-day trial](season-recovery.md) combines training wounds, outgoing attacks and incoming defenses in the same economy. The [17-plan comparison](healing-balance.md) tests treatment prices and payment strategies with random recruitment and up to three daily visits.

The player recalls daily recovery in early rounds and eventually a 15-minute interval. The [beginner guide](beginners-guide.md#reviving) describes automatic revival every 15 minutes and a separate schedule for salary, attacks and training. Free recovery is confirmed every 15 minutes. Each automatic recovery restores every warrior to 100% HP, including those at 0 HP.

## Small-population trial

Compare global recovery every **15, 30 or 60 minutes** (96, 48 or 24 times per day). Keep daily attack allowances and any repeat-target limit independent of recovery.

Start with five human lords in range. If every fight ends in elimination and nobody heals, at most four battles can occur across the entire group between recoveries. Separately, the one-attack-per-rival limit allows only four human targets per lord per reset even with instant recovery.

Compare short sessions clustered after a reset with sessions spread throughout the day. Record time to first fight, distinct human opponents, unused attacks and healing spend. Separate cases where the attacker has no survivors from cases where targets are dead, outside the level range or blocked by repeat limits.

## NPC lords

In the proposed active NPC trial, NPC lords can initiate attacks against human lords, including offline players. Apply the same level range, warrior availability, attack cost, combat and persistent damage rules. An NPC victory can leave a human lord with no living warriors until recovery.

Compare human-only worlds, passive NPC opponents and NPCs that initiate attacks. Keep the passive case as a control to isolate the effect of incoming attacks. For each recovery interval, measure how often players start a session with no living warriors after an NPC attack, how long they wait to fight and how much they spend on healing. Track incoming NPC attacks per player to detect repeated targeting.

NPC population size, attack frequency, target selection and rewards remain open. The [earlier population study](population-study.md) tested a limited fallback for levels 1–3 in larger worlds.
