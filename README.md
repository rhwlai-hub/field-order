# Field Order

A browser-based WWII hex wargame in which each battle is a data file. The rules engine and the computer opponent are the same for every battle, and a new battle needs no new code.

No build step and no dependencies: plain HTML, CSS and JavaScript.

**[Play it in your browser](https://rhwlai-hub.github.io/field-order/)**

## Play

To run it locally instead, open `index.html` through any static web server, for example:

```bash
python3 -m http.server 8000
```

Then visit <http://localhost:8000>. You can also host the folder on GitHub Pages.

Play either side against the computer, or two players on one screen. A game in progress is saved in your browser.

## Included battles

- **The Bastogne Crossroads, December 1944** (`scenarios/bastogne.js`): inspired by the real battle, with simplified strengths, map and timing. Not a historical simulation.
- **Crossing at Valdmere, 1944** (`scenarios/valdmere.js`): a fictional river-crossing battle with invented places and generic sides.
- **Kursk: Operation Citadel, July 1943** (`scenarios/kursk.js`): German pincers from north and south against the Soviet defence belts, with the 5th Guards Tank Army arriving near Prokhorovka. Simplified, with forces grouped as divisions and corps. Not a historical simulation.

None of the battles has been balanced through playtesting yet.

## Rules in brief

- Each turn, every side has a movement phase, then a combat phase.
- **Movement:** each unit moves once. Roads cost ½ per hex and bridge rivers; crossing a river elsewhere costs 2 extra. Entering a hex next to an enemy unit (its zone of control) ends the move, and a unit may not move straight from one enemy zone to another. Artillery has no zone of control.
- **Combat:** attack strength ÷ defence strength gives an odds column from 1:2 to 6:1. It shifts left for defensive terrain, for attacking across an unbridged river (engineers cancel this) and for artillery attacking alone, and right for armour attacking into open ground. Then roll one die on the combat results table.
- **Losses:** units have two steps, full and reduced. Defenders may be forced to retreat; one that cannot retreat loses a step. An attacker may advance into a hex the defender has left.
- **Victory:** moving into an objective takes it. The scenario names a side that must hold a set number of victory points (VP) by the last turn. Holding every objective, or destroying the whole enemy army, wins at once.

The full rules, the combat table and the terrain table are on the in-game Rules screen.

## Writing a scenario

A scenario is one object. Built-in scenarios are files in `scenarios/` that call `window.SCENARIOS.push({...})`; list each one with a `<script>` tag in `index.html`, before `engine.js`. You can also paste scenario JSON into the game under **Battles → Make your own battle**.

```js
{
  id: 'my-battle', title: 'My Battle', date: 'June 1944', blurb: 'One-paragraph briefing.',
  turns: 8,
  order: ['a', 'b'],                        // who moves first
  sides: [
    { id: 'a', name: 'Allied Army', color: '#b0a668', ink: '#1d1f14' },
    { id: 'b', name: 'Axis Army',   color: '#55606b', ink: '#f4f1e8' }
  ],
  map: { rows: ['..ff.h', '.u..f.', 'mm..u.'] },  // one letter per hex
  roads:  [['0102', '0503']],               // waypoints, joined in straight hex lines
  rivers: ['0301:SE', '0302:NE'],           // hex edges: N NE SE S SW NW
  objectives: [{ hex: '0502', name: 'Town', vp: 3, owner: 'b' }],
  victory: { side: 'a', vp: 3, text: 'Shown to players.' },
  units: [
    { id: 'a1', side: 'a', name: '1st Rifles', type: 'inf', size: 'III', cs: [4, 2], mv: 4, hex: '0103' },
    { id: 'a2', side: 'a', name: 'Guns',       type: 'art', size: 'III', cs: [3, 2], mv: 2, range: 2, hex: '0203' },
    { id: 'b1', side: 'b', name: 'Panzers',    type: 'arm', size: 'X',   cs: [7, 4], mv: 6, hex: '0601', arrive: 3 }
  ]
}
```

- **Hexes** are named `CCRR`: column, then row, both starting at 1 from the top left (`0101`). Columns are flat-topped, and even-numbered columns sit half a hex lower than odd ones.
- **Terrain letters:** `.` clear, `f` forest, `h` hills, `m` marsh, `u` town, `d` fortified belt (move 2, defence −2), `w` lake (impassable), `x` off the map.
- **Unit types:** `inf`, `arm`, `mech`, `art`, `para`, `recon`, `at`, `eng`. `cs` is combat strength as `[full, reduced]`, and `mv` is movement points. `arrive` makes the unit a reinforcement that enters on that turn at its `hex`. `range` lets a unit join attacks from that many hexes away.
- **Optional:** `terrain` adds or overrides terrain types (`{ name, mv, def, fill, armorMv }`). `ai: { a: 'attack' }` sets how the computer plays a side; by default the side named in `victory` attacks.

## Files

- `index.html`: page, styles and rules screen
- `engine.js`: hex maths, movement, combat, victory, computer opponent and rendering
- `scenarios/`: one file per battle

## License

MIT. See [LICENSE](LICENSE).
