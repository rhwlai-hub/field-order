// Scenario: Kursk — Operation Citadel, July 1943.
// An original, simplified scenario inspired by the battle. Forces are grouped
// as divisions and corps, and strengths, map and timing are abstracted for
// play balance; it is not a historical simulation.
(function () {
  const rivers = [];
  // The Psel: east–west between rows 10 and 11, columns 5 to 11.
  for (let c = 5; c <= 11; c++) {
    const h = String(c).padStart(2, '0') + '10';
    rivers.push(h + ':S');
    if (c % 2 === 0) rivers.push(h + ':SE', h + ':SW');
  }
  // The Northern Donets: north–south along the east side of column 11, rows 13 to 16.
  for (let r = 13; r <= 16; r++) rivers.push('11' + r + ':NE', '11' + r + ':SE');

  window.SCENARIOS.push({
    id: 'kursk-1943',
    title: 'Kursk: Operation Citadel',
    date: 'July 1943',
    blurb: 'Two German pincers strike the Kursk salient from north and south. The Red Army waits behind belt after belt of trenches and minefields, with a tank army in reserve near Prokhorovka.',
    turns: 8,
    order: ['de', 'su'],
    sides: [
      { id: 'de', name: 'German Army', color: '#55606b', ink: '#f4f1e8' },
      { id: 'su', name: 'Red Army', color: '#9a4a3a', ink: '#fff4e6' }
    ],
    map: {
      rows: [
        'f......f......f.',
        '...f.......f....',
        '.f...h.........f',
        '...ddddddddd..f.',
        '.f..h.uhu..u....',
        '..ddddddddd..f..',
        '.f.....f....h...',
        'f...f...u.....f.',
        '..f......h...f..',
        'f..f...u...u....',
        '.f..ddddddddd..f',
        '..f...h....f....',
        'f..dddddddddd...',
        '.....f....f..f..',
        '..f.......u...f.',
        '.f.....f.......f'
      ]
    },
    rivers,
    roads: [
      ['0901', '0905', '0908'],
      ['0501', '0705', '0908'],
      ['1201', '1205', '0908'],
      ['1116', '1115', '0810', '0908'],
      ['1115', '1210', '0908'],
      ['0116', '0810'],
      ['1601', '1408', '1210']
    ],
    objectives: [
      { hex: '0908', name: 'Kursk', vp: 5, owner: 'su' },
      { hex: '0705', name: 'Olkhovatka', vp: 2, owner: 'su' },
      { hex: '0905', name: 'Ponyri', vp: 1, owner: 'su' },
      { hex: '1205', name: 'Maloarkhangelsk', vp: 1, owner: 'su' },
      { hex: '0810', name: 'Oboyan', vp: 2, owner: 'su' },
      { hex: '1210', name: 'Prokhorovka', vp: 2, owner: 'su' },
      { hex: '1115', name: 'Belgorod', vp: 1, owner: 'de' }
    ],
    victory: {
      side: 'de', vp: 7,
      text: 'Germans win by holding 7 VP at the end of turn 8 (Belgorod counts), or every objective at any time. Otherwise the Red Army wins.'
    },
    units: [
      // German Army — north: 9th Army
      { id: 'g2pz', side: 'de', name: '2nd Panzer Division', type: 'arm', size: 'XX', cs: [8, 4], mv: 6, hex: '0702' },
      { id: 'g20pz', side: 'de', name: '20th Panzer Division', type: 'arm', size: 'XX', cs: [6, 3], mv: 6, hex: '0802' },
      { id: 'g6id', side: 'de', name: '6th Infantry Division', type: 'inf', size: 'XX', cs: [5, 3], mv: 4, hex: '0902' },
      { id: 'g292', side: 'de', name: '292nd Infantry Division', type: 'inf', size: 'XX', cs: [5, 3], mv: 4, hex: '1002' },
      { id: 'g86', side: 'de', name: '86th Infantry Division', type: 'inf', size: 'XX', cs: [5, 3], mv: 4, hex: '1102' },
      { id: 'g78', side: 'de', name: '78th Sturm Division', type: 'inf', size: 'XX', cs: [5, 3], mv: 4, hex: '1202' },
      { id: 'g505', side: 'de', name: '505th Heavy Tank Battalion', type: 'arm', size: 'II', cs: [5, 3], mv: 5, hex: '0803' },
      { id: 'g656', side: 'de', name: '656th Heavy Tank Destroyer Regiment', type: 'at', size: 'III', cs: [6, 3], mv: 4, hex: '0903' },
      { id: 'garN', side: 'de', name: '9th Army Artillery', type: 'art', size: 'XXX', cs: [4, 2], mv: 2, range: 2, hex: '0801' },
      { id: 'g9pz', side: 'de', name: '9th Panzer Division', type: 'arm', size: 'XX', cs: [7, 4], mv: 6, hex: '0701', arrive: 2 },
      { id: 'g18pz', side: 'de', name: '18th Panzer Division', type: 'arm', size: 'XX', cs: [6, 3], mv: 6, hex: '1001', arrive: 2 },
      // German Army — south: 4th Panzer Army
      { id: 'glah', side: 'de', name: 'Leibstandarte SS Panzergrenadier Division', type: 'arm', size: 'XX', cs: [9, 5], mv: 6, hex: '0814' },
      { id: 'gdr', side: 'de', name: 'Das Reich SS Panzergrenadier Division', type: 'arm', size: 'XX', cs: [9, 5], mv: 6, hex: '0914' },
      { id: 'gtk', side: 'de', name: 'Totenkopf SS Panzergrenadier Division', type: 'arm', size: 'XX', cs: [9, 5], mv: 6, hex: '1014' },
      { id: 'ggd', side: 'de', name: 'Grossdeutschland Division', type: 'mech', size: 'XX', cs: [10, 5], mv: 6, hex: '0614' },
      { id: 'g11pz', side: 'de', name: '11th Panzer Division', type: 'arm', size: 'XX', cs: [7, 4], mv: 6, hex: '0714' },
      { id: 'g3pz', side: 'de', name: '3rd Panzer Division', type: 'arm', size: 'XX', cs: [6, 3], mv: 6, hex: '0514' },
      { id: 'g167', side: 'de', name: '167th Infantry Division', type: 'inf', size: 'XX', cs: [5, 3], mv: 4, hex: '0415' },
      { id: 'garS', side: 'de', name: '4th Panzer Army Artillery', type: 'art', size: 'XXX', cs: [4, 2], mv: 2, range: 2, hex: '0815' },
      // German Army — south-east: Army Detachment Kempf, across the Donets
      { id: 'g6pz', side: 'de', name: '6th Panzer Division', type: 'arm', size: 'XX', cs: [7, 4], mv: 6, hex: '1215' },
      { id: 'g7pz', side: 'de', name: '7th Panzer Division', type: 'arm', size: 'XX', cs: [7, 4], mv: 6, hex: '1314' },
      { id: 'g19pz', side: 'de', name: '19th Panzer Division', type: 'arm', size: 'XX', cs: [6, 3], mv: 6, hex: '1216' },
      { id: 'g106', side: 'de', name: '106th Infantry Division', type: 'inf', size: 'XX', cs: [5, 3], mv: 4, hex: '1415' },
      { id: 'gwk', side: 'de', name: 'Wiking SS Panzergrenadier Division', type: 'mech', size: 'XX', cs: [7, 4], mv: 6, hex: '0916', arrive: 4 },

      // Red Army — north: Central Front
      { id: 's29', side: 'su', name: '29th Rifle Corps', type: 'inf', size: 'XXX', cs: [5, 3], mv: 4, hex: '0504' },
      { id: 's15', side: 'su', name: '15th Rifle Corps', type: 'inf', size: 'XXX', cs: [5, 3], mv: 4, hex: '0704' },
      { id: 's17g', side: 'su', name: '17th Guards Rifle Corps', type: 'inf', size: 'XXX', cs: [6, 3], mv: 4, hex: '0904' },
      { id: 's18g', side: 'su', name: '18th Guards Rifle Corps', type: 'inf', size: 'XXX', cs: [6, 3], mv: 4, hex: '1104' },
      { id: 's70', side: 'su', name: '70th Army', type: 'inf', size: 'XXXX', cs: [5, 3], mv: 4, hex: '0606' },
      { id: 's13', side: 'su', name: '13th Army Reserve', type: 'inf', size: 'XXX', cs: [5, 3], mv: 4, hex: '0806' },
      { id: 's48', side: 'su', name: '48th Army', type: 'inf', size: 'XXXX', cs: [5, 3], mv: 4, hex: '1006' },
      { id: 's16tk', side: 'su', name: '16th Tank Corps', type: 'arm', size: 'XXX', cs: [6, 3], mv: 5, hex: '0807' },
      { id: 's19tk', side: 'su', name: '19th Tank Corps', type: 'arm', size: 'XXX', cs: [6, 3], mv: 5, hex: '0907' },
      { id: 's3tk', side: 'su', name: '3rd Tank Corps', type: 'arm', size: 'XXX', cs: [5, 3], mv: 5, hex: '1107' },
      { id: 'sarN', side: 'su', name: '4th Artillery Breakthrough Corps', type: 'art', size: 'XXX', cs: [5, 3], mv: 2, range: 2, hex: '0905' },
      // Red Army — south: Voronezh Front
      { id: 's22g', side: 'su', name: '22nd Guards Rifle Corps', type: 'inf', size: 'XXX', cs: [5, 3], mv: 4, hex: '0513' },
      { id: 's23g', side: 'su', name: '23rd Guards Rifle Corps', type: 'inf', size: 'XXX', cs: [6, 3], mv: 4, hex: '0713' },
      { id: 's6gA', side: 'su', name: '6th Guards Army Reserve', type: 'inf', size: 'XXX', cs: [5, 3], mv: 4, hex: '0913' },
      { id: 's24g', side: 'su', name: '24th Guards Rifle Corps', type: 'inf', size: 'XXX', cs: [5, 3], mv: 4, hex: '1213' },
      { id: 's25g', side: 'su', name: '25th Guards Rifle Corps', type: 'inf', size: 'XXX', cs: [5, 3], mv: 4, hex: '1313' },
      { id: 's6tk', side: 'su', name: '6th Tank Corps', type: 'arm', size: 'XXX', cs: [6, 3], mv: 5, hex: '0711' },
      { id: 's3mc', side: 'su', name: '3rd Mechanised Corps', type: 'mech', size: 'XXX', cs: [6, 3], mv: 5, hex: '0911' },
      { id: 's31tk', side: 'su', name: '31st Tank Corps', type: 'arm', size: 'XXX', cs: [5, 3], mv: 5, hex: '1111' },
      { id: 's69', side: 'su', name: '69th Army', type: 'inf', size: 'XXXX', cs: [5, 3], mv: 4, hex: '1311' },
      { id: 's40', side: 'su', name: '40th Army', type: 'inf', size: 'XXXX', cs: [5, 3], mv: 4, hex: '0410' },
      { id: 'sat', side: 'su', name: 'Anti-tank Brigades', type: 'at', size: 'X', cs: [4, 2], mv: 4, hex: '1012' },
      { id: 'sarS', side: 'su', name: 'Voronezh Front Artillery', type: 'art', size: 'XXX', cs: [4, 2], mv: 2, range: 2, hex: '0812' },
      // Red Army — reserves: Steppe Front
      { id: 's5gt', side: 'su', name: '5th Guards Tank Army', type: 'arm', size: 'XXXX', cs: [10, 5], mv: 6, hex: '1408', arrive: 3 },
      { id: 's5ga', side: 'su', name: '5th Guards Army', type: 'inf', size: 'XXXX', cs: [7, 4], mv: 4, hex: '1308', arrive: 4 }
    ]
  });
})();
