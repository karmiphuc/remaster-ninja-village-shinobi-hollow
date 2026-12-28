# Soldier probe

A test of jointed soldiers for the battles. Nothing in the game uses it.

- `figure.js`: one body with joints, drawn in code. The body plan follows Susuki (MIT, see `../susuki-village/SUSUKI-LICENSE.txt`).
- Stances and blows follow Karmi's `code-sculpted-armies` kit (`kit/docs/MOTION.md`, spear, bow and gun tables in `kit/src/04yx-fight.js`), rewritten as a few key poses: side-on, feet wide, rear hand at the hip near the butt, weight back, then the rear leg drives.
- Heads, faces, hair and hats are the game's own pictures (`headPB`), turned about the neck. Karmi found the first version, with slim bodies and drawn heads, less cute but liked its movement: keep the big heads.
- `moves.js`: motions as a few key poses each, for spear, bow and gun, with shared reactions.
- `index.html`: open it to compare with today's soldiers. Rebuild it with `node prototypes/soldier-probe/build.cjs`.

Tried in a private copy of the game by replacing the rank and file's `footSoldierFrame` and `reactionHumanFrame`: one seeded battle per mode gave the same troop counts as before (Classic to the end, real-time up to its first duel choice), and soldier art took slightly less memory. Battles started 1.5 to 2.6 seconds later, with every man drawn three times over by the rough hook.

Not covered: heroes, cavalry, duels, swords, polearms with blades, and the looks of each armour and helmet.
