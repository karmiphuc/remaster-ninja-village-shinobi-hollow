# Clan offensives and ninjutsu weights

## Why

Until this change no rival clan ever acted: 41 castles waited to be attacked, and only uprisings and roaming bands moved. Early conquests also returned more than they cost, so nothing pushed back after a win.

## Clan offensives (合戦)

After two castle victories a neighbouring clan sometimes sends a host against a province you hold.

- **Warning:** three months, announced with a *Show on map* button. The map shows a red arrow from its castle to your province.
- **Four answers:** beat the host in the field; strike the castle it left (garrison −25% while the host is out); buy a truce (12 months with that clan, each one 25% dearer than the last); or let the province fall. It can be retaken like a province lost to an uprising.
- **Winning** pays gold and gear, and leaves that castle 25% weaker for five months.
- **Losing** to the host is not the end: its casualties stay lost, and the province stands until the deadline. A host waits for an army that is already marching to it.
- **Pace:** one at a time, never together with an uprising, 11 to 17 months from one muster to the next. The first comes 6 to 10 months after the second castle, or after loading an older save that already has two.
- **Size:** the smaller of 70% of its castle's garrison and 110% of the strongest garrison you have beaten, with castle growth. Your army and gear are never looked at.
- A clan that pays you tribute keeps the peace. The Iron Keep never sends a host.
- **Village → Options → Rival attacks** turns it off.

Measured with ordinary armies and the starting officers (four seeded fights per step):

| Provinces held | Men needed to beat the host | Men needed for one of the three easiest castles |
|---|---|---|
| 3 or 5 | 20 | 99 |
| 8 | 124 | 155 |
| 12 | 155 | 243 |
| 18 | 243 | 380 |

Code: `WAR`, `warTick()`, `warPower()`, `spawnOffensive()`, `drawOffensive()` in `index.html`. Hosts are camps with `war` (target) and `from` (castle). New optional save fields: `G.warNext`, `G.truce`, `G.warPaid`, `G.rivalWar` and `thin` on a province; the save version stays 1. Test: `tests/clan-offensives.cjs`.

## Ninjutsu, Last Stand and the first Matchlock

Margin = your surviving share minus the enemy's, in percent, over 60 seeded battles of 300 of each arm a side. Without ninjutsu it is 3.

| Scroll | Ki | Before | Margin | Now | Margin |
|---|---|---|---|---|---|
| Smoke Veil | 1 | enemy shooting −60% | 48 | −30% | 27 |
| Wind Blade | 1 | 10% of the front | 20 | 12% | 22 |
| Fire Scroll | 2 | 16% of the rear | 33 | 22% | 41 |
| Shadow Clones | 2 | +40% | 37 | +50% | 41 |

All four live in `JUTSU_K`, shared by Classic, Real-time and auto-resolve. The lord of the Iron Keep also casts the Fire Scroll, so his is stronger too.

- **Last Stand** now gives +8% attack per level below half strength (was +4%), up to +24%, within a +32% cap. At level 3 its margin went from 9 to 12.
- **Matchlock** costs 200G (was 290G). It was dearer than the better Sakai Matchlock (230G).

Infantry gains little from extra attack in mixed armies. That is its role as the screen, so it was left alone.
