// Scenario: The Bastogne Crossroads, December 1944.
// An original, simplified scenario inspired by the battle. Strengths, map and
// timing are abstracted for play balance; it is not a historical simulation.
(function () {
  // A river runs north–south along the east side of column 13.
  const rivers = [];
  for (let r = 1; r <= 12; r++) {
    const h = '13' + String(r).padStart(2, '0');
    rivers.push(h + ':NE', h + ':SE');
  }

  window.SCENARIOS.push({
    id: 'bastogne-1944',
    title: 'The Bastogne Crossroads',
    date: 'December 1944',
    blurb: 'German armour breaks through the Ardennes and races for the road junction at Bastogne. The Americans must hold the crossroads until relief arrives from the south.',
    turns: 8,
    order: ['de', 'us'],
    sides: [
      { id: 'de', name: 'German Army', color: '#55606b', ink: '#f4f1e8' },
      { id: 'us', name: 'US Army', color: '#b0a668', ink: '#1d1f14' }
    ],
    map: {
      rows: [
        'f..ffh...ffh..ff',
        '..fff..u..f.hh.f',
        '.h.....ff....h..',
        'ff..f...h..u..ff',
        '..u..ff.....fh..',
        '.f.....u..f....u',
        '..h.ff....h.ff..',
        'f....f..u.....h.',
        '..ff....fff..f..',
        '.u..h.f.....u..f',
        'f..f..h.ff..f...',
        '..f...f....f..ff'
      ]
    },
    rivers,
    roads: [
      ['0801', '0806', '0812'],
      ['0106', '0305', '0806'],
      ['0806', '1204', '1601'],
      ['0806', '1606'],
      ['0806', '0210'],
      ['0806', '1310', '1312'],
      ['0305', '0210']
    ],
    objectives: [
      { hex: '0806', name: 'Bastogne', vp: 4, owner: 'us' },
      { hex: '0802', name: 'Noville', vp: 1, owner: 'us' },
      { hex: '0305', name: 'Sibret', vp: 1, owner: 'us' },
      { hex: '0210', name: 'Neufchâteau', vp: 2, owner: 'us' },
      { hex: '1204', name: 'Clervaux', vp: 1, owner: 'us' },
      { hex: '1310', name: 'Martelange', vp: 1, owner: 'us' }
    ],
    victory: {
      side: 'de', vp: 6,
      text: 'Germans win by holding 6 VP at the end of turn 8, or every objective at any time. Otherwise the Americans win.'
    },
    units: [
      // German Army
      { id: 'd116', side: 'de', name: '116th Panzer Division', type: 'arm', size: 'XX', cs: [8, 4], mv: 6, hex: '1501' },
      { id: 'd2pz', side: 'de', name: '2nd Panzer Division', type: 'arm', size: 'XX', cs: [9, 5], mv: 6, hex: '1503' },
      { id: 'dpzl', side: 'de', name: 'Panzer Lehr Division', type: 'arm', size: 'XX', cs: [9, 5], mv: 6, hex: '1605' },
      { id: 'd26', side: 'de', name: '26th Volksgrenadier Division', type: 'inf', size: 'XX', cs: [6, 3], mv: 4, hex: '1404' },
      { id: 'd560', side: 'de', name: '560th Volksgrenadier Division', type: 'inf', size: 'XX', cs: [5, 3], mv: 4, hex: '1407' },
      { id: 'd5fj', side: 'de', name: '5th Fallschirmjäger Division', type: 'para', size: 'XX', cs: [5, 3], mv: 4, hex: '1609' },
      { id: 'd352', side: 'de', name: '352nd Volksgrenadier Division', type: 'inf', size: 'XX', cs: [5, 3], mv: 4, hex: '1511' },
      { id: 'd15', side: 'de', name: '15th Panzergrenadier Division', type: 'mech', size: 'XX', cs: [7, 4], mv: 5, hex: '1606', arrive: 2 },
      { id: 'dfbb', side: 'de', name: 'Führer Begleit Brigade', type: 'arm', size: 'X', cs: [6, 3], mv: 6, hex: '1601', arrive: 3 },
      { id: 'd9pz', side: 'de', name: '9th Panzer Division', type: 'arm', size: 'XX', cs: [8, 4], mv: 6, hex: '1606', arrive: 4 },
      { id: 'd167', side: 'de', name: '167th Volksgrenadier Division', type: 'inf', size: 'XX', cs: [5, 3], mv: 4, hex: '1612', arrive: 5 },
      // US Army
      { id: 'u28', side: 'us', name: '28th Infantry Division', type: 'inf', size: 'XX', cs: [5, 3], mv: 4, hex: '1204' },
      { id: 'u110', side: 'us', name: '110th Infantry Regiment', type: 'inf', size: 'III', cs: [3, 2], mv: 4, hex: '1208' },
      { id: 'u12', side: 'us', name: '12th Infantry Regiment', type: 'inf', size: 'III', cs: [3, 2], mv: 4, hex: '1211' },
      { id: 'uccr', side: 'us', name: 'CCR, 9th Armored Division', type: 'arm', size: 'X', cs: [4, 2], mv: 5, hex: '1007' },
      { id: 'uccb', side: 'us', name: 'CCB, 10th Armored Division', type: 'arm', size: 'X', cs: [5, 3], mv: 5, hex: '0806' },
      { id: 'u705', side: 'us', name: '705th Tank Destroyer Battalion', type: 'at', size: 'II', cs: [3, 2], mv: 6, hex: '0905' },
      { id: 'u333', side: 'us', name: '333rd Field Artillery Group', type: 'art', size: 'III', cs: [3, 2], mv: 2, range: 2, hex: '0706' },
      { id: 'u101', side: 'us', name: '101st Airborne Division', type: 'para', size: 'XX', cs: [7, 4], mv: 4, hex: '0106', arrive: 2 },
      { id: 'u4ar', side: 'us', name: '4th Armored Division', type: 'arm', size: 'XX', cs: [9, 5], mv: 6, hex: '0812', arrive: 4 },
      { id: 'u26', side: 'us', name: '26th Infantry Division', type: 'inf', size: 'XX', cs: [6, 3], mv: 4, hex: '1312', arrive: 5 },
      { id: 'u80', side: 'us', name: '80th Infantry Division', type: 'inf', size: 'XX', cs: [6, 3], mv: 4, hex: '0512', arrive: 6 }
    ]
  });
})();
