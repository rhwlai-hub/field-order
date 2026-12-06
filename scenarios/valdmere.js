// Scenario: Crossing at Valdmere, 1944.
// A fictional battle in a fictional valley: an example of an "abstract"
// WWII scenario with generic sides and invented place names.
(function () {
  // A river runs east–west between rows 5 and 6.
  const rivers = [];
  for (let c = 1; c <= 14; c++) {
    const h = String(c).padStart(2, '0') + '05';
    rivers.push(h + ':S');
    if (c % 2 === 0) rivers.push(h + ':SE', h + ':SW');
  }

  window.SCENARIOS.push({
    id: 'valdmere-1944',
    title: 'Crossing at Valdmere',
    date: 'Autumn 1944 · fictional',
    blurb: 'An Allied corps must force a river line and take the bridge town of Valdmere and the ridge beyond before enemy armour arrives to seal the valley.',
    turns: 7,
    order: ['al', 'ax'],
    sides: [
      { id: 'al', name: 'Allied Corps', color: '#b79a5e', ink: '#1e1a10' },
      { id: 'ax', name: 'Axis Defenders', color: '#4d5866', ink: '#f2efe6' }
    ],
    map: {
      rows: [
        'hh..ff...hh..f',
        '.h..f..u..hh..',
        '....ff.....f..',
        'f.h....hh...f.',
        '..u...ff..u...',
        'mm....f..m....',
        'm..f.....mm..f',
        '..ff..u.......',
        '.f....ff..f..u',
        '....f.....ff..'
      ]
    },
    rivers,
    roads: [
      ['0710', '0708', '0305', '0802', '0801'],
      ['1410', '1409', '1105', '0804', '0802'],
      ['0101', '0305'],
      ['1105', '1401']
    ],
    objectives: [
      { hex: '1105', name: 'Valdmere', vp: 3, owner: 'ax' },
      { hex: '0802', name: 'Brandt', vp: 2, owner: 'ax' },
      { hex: '0804', name: 'Kessel Ridge', vp: 2, owner: 'ax' },
      { hex: '0305', name: 'Oster Mill', vp: 1, owner: 'ax' },
      { hex: '0708', name: 'Lindau', vp: 1, owner: 'al' },
      { hex: '1409', name: 'Hollin', vp: 1, owner: 'al' }
    ],
    victory: {
      side: 'al', vp: 7,
      text: 'The Allies win by holding 7 VP at the end of turn 7, or every objective at any time. Otherwise the Axis wins.'
    },
    units: [
      // Allied Corps
      { id: 'a1', side: 'al', name: '1st Rifle Regiment', type: 'inf', size: 'III', cs: [4, 2], mv: 4, hex: '0207' },
      { id: 'a2', side: 'al', name: '2nd Rifle Regiment', type: 'inf', size: 'III', cs: [4, 2], mv: 4, hex: '0507' },
      { id: 'a3', side: 'al', name: '3rd Rifle Regiment', type: 'inf', size: 'III', cs: [4, 2], mv: 4, hex: '0807' },
      { id: 'a4', side: 'al', name: '4th Rifle Regiment', type: 'inf', size: 'III', cs: [4, 2], mv: 4, hex: '1107' },
      { id: 'a5', side: 'al', name: 'Highland Regiment', type: 'inf', size: 'III', cs: [4, 2], mv: 4, hex: '1307' },
      { id: 'a6', side: 'al', name: 'Red Armoured Brigade', type: 'arm', size: 'X', cs: [6, 3], mv: 5, hex: '0708' },
      { id: 'a7', side: 'al', name: 'Grey Armoured Brigade', type: 'arm', size: 'X', cs: [6, 3], mv: 5, hex: '1208' },
      { id: 'a8', side: 'al', name: 'Corps Artillery (West)', type: 'art', size: 'III', cs: [4, 2], mv: 2, range: 2, hex: '0609' },
      { id: 'a9', side: 'al', name: 'Corps Artillery (East)', type: 'art', size: 'III', cs: [4, 2], mv: 2, range: 2, hex: '1009' },
      { id: 'a10', side: 'al', name: 'Bridging Engineers', type: 'eng', size: 'II', cs: [3, 2], mv: 4, hex: '0908' },
      { id: 'a11', side: 'al', name: 'Reserve Rifle Brigade', type: 'inf', size: 'X', cs: [5, 3], mv: 4, hex: '0710', arrive: 3 },
      { id: 'a12', side: 'al', name: 'Guards Armoured Brigade', type: 'arm', size: 'X', cs: [7, 4], mv: 5, hex: '1410', arrive: 5 },
      // Axis Defenders
      { id: 'x1', side: 'ax', name: 'Grenadier Regiment 81', type: 'inf', size: 'III', cs: [5, 3], mv: 3, hex: '0305' },
      { id: 'x2', side: 'ax', name: 'Grenadier Regiment 82', type: 'inf', size: 'III', cs: [5, 3], mv: 3, hex: '0605' },
      { id: 'x3', side: 'ax', name: 'Valdmere Garrison', type: 'inf', size: 'III', cs: [5, 3], mv: 3, hex: '1105' },
      { id: 'x4', side: 'ax', name: 'Fusilier Battalion', type: 'inf', size: 'II', cs: [3, 2], mv: 3, hex: '1305' },
      { id: 'x5', side: 'ax', name: 'Grenadier Regiment 83', type: 'inf', size: 'III', cs: [5, 3], mv: 3, hex: '0804' },
      { id: 'x6', side: 'ax', name: 'Artillery Regiment 40', type: 'art', size: 'III', cs: [4, 2], mv: 2, range: 2, hex: '0903' },
      { id: 'x7', side: 'ax', name: 'Kampfgruppe Holt', type: 'arm', size: 'X', cs: [7, 4], mv: 5, hex: '0801', arrive: 2 },
      { id: 'x8', side: 'ax', name: 'Panzergrenadier Regiment 9', type: 'mech', size: 'III', cs: [5, 3], mv: 5, hex: '1401', arrive: 4 }
    ]
  });
})();
