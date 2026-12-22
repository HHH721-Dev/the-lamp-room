/* The Lamp Room — the puzzle chain, the objects you can carry, the notebook
   entries and the hints. Every code is fixed: read the room, do not guess. */
(function () {
  'use strict';

  var LR = window.LampRoom = window.LampRoom || {};

  var CODES = {
    drawer: '146',
    chest: '155',
    door: '419'
  };

  function codeHint(code) {
    return code.split('').join(' \u00b7 ');
  }

  function codeSpaced(code) {
    return code.split('').join(' ');
  }

  var ICONS = {
    note:
      '<svg viewBox="0 0 120 90" aria-hidden="true">' +
      '<path d="M24 12h62l14 14v52H24z" fill="#e6d7b8" stroke="#9a7c4c" stroke-width="2"/>' +
      '<path d="M86 12v14h14" fill="#cbb98f" stroke="#9a7c4c" stroke-width="2"/>' +
      '<path d="M36 38h46M36 48h46M36 58h32" stroke="#6d5738" stroke-width="2" stroke-linecap="round"/>' +
      '<circle cx="32" cy="30" r="3" fill="#a8422f"/></svg>',
    halfnote:
      '<svg viewBox="0 0 120 90" aria-hidden="true">' +
      '<path d="M20 14h52l8 10-6 9 8 12-10 8 6 12-8 9H20z" fill="#ead9b6" stroke="#9a7c4c" stroke-width="2"/>' +
      '<path d="M30 34h34M30 44h28M30 54h32" stroke="#6d5738" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M74 18l6 12-8 10 9 13-7 12" fill="none" stroke="#b8422f" stroke-width="1.5" opacity=".5"/></svg>',
    fuse:
      '<svg viewBox="0 0 120 90" aria-hidden="true">' +
      '<rect x="40" y="26" width="40" height="38" rx="5" fill="#d9c9a8" stroke="#8f7a58" stroke-width="2"/>' +
      '<rect x="34" y="30" width="10" height="30" rx="3" fill="#b98a3f" stroke="#6d4c21" stroke-width="2"/>' +
      '<rect x="76" y="30" width="10" height="30" rx="3" fill="#b98a3f" stroke="#6d4c21" stroke-width="2"/>' +
      '<path d="M48 34v22M60 34v22M72 34v22" stroke="#a89271" stroke-width="1.5" opacity=".7"/></svg>',
    lens:
      '<svg viewBox="0 0 120 90" aria-hidden="true">' +
      '<circle cx="60" cy="45" r="27" fill="#bfe0dd" stroke="#b98638" stroke-width="7"/>' +
      '<circle cx="60" cy="45" r="19" fill="none" stroke="#7fb3ac" stroke-width="1.5" opacity=".6"/>' +
      '<circle cx="60" cy="45" r="10" fill="none" stroke="#e8f4f0" stroke-width="1.5" opacity=".65"/>' +
      '<path d="M44 32 Q50 24 60 22" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" opacity=".55"/>' +
      '<path d="M60 72 l0 8" stroke="#b98638" stroke-width="5" stroke-linecap="round"/>' +
      '</svg>',
    log:
      '<svg viewBox="0 0 120 90" aria-hidden="true">' +
      '<path d="M24 20c0-4 4-6 8-6h58v58H32c-4 0-8-2-8-6z" fill="#5b3a22" stroke="#2e1c11" stroke-width="2"/>' +
      '<path d="M32 14v58" stroke="#2e1c11" stroke-width="4"/>' +
      '<path d="M44 30h34M44 40h34M44 50h24" stroke="#d6bd8f" stroke-width="2" stroke-linecap="round" opacity=".7"/>' +
      '<path d="M78 14v10l-5-3-5 3V14" fill="#b8422f"/></svg>'
  };

  var ITEMS = {
    note: {
      key: 'note',
      name: 'Desk Note',
      kicker: 'Found on the work desk',
      title: 'A note in the keeper\u2019s hand',
      paragraphs: [
        'DRAWER \u2014',
        'the dead hour, the flood mark, the lamp\u2019s number.',
        'Every wheel is one tooth short: turn each number back by one.'
      ],
      footnote: 'The minute hand lies when the power dies.',
      icon: ICONS.note,
      paper: true
    },
    halfnote: {
      key: 'halfnote',
      name: 'Half Note',
      kicker: 'Torn from a letter',
      title: 'The other half of a thought',
      paragraphs: [
        '\u2026 not the year they raised me, nor the year they mended me.',
        'The chest wants the years this light has burned.',
        'Count from the first stone to this storm.'
      ],
      footnote: 'Three wheels. Three digits. Nothing about the minute.',
      icon: ICONS.halfnote,
      paper: true,
      torn: true
    },
    fuse: {
      key: 'fuse',
      name: 'Fuse',
      kicker: 'From the work drawer',
      title: 'A 30A ceramic fuse',
      paragraphs: [
        'Heavy, cool, and unbroken. The brass caps are stamped 30A.',
        'The breaker box beside the great lamp has an empty socket.'
      ],
      footnote: 'Hold it, then click the breaker box.',
      icon: ICONS.fuse,
      usable: true
    },
    lens: {
      key: 'lens',
      name: 'Lens',
      kicker: 'From the sea chest',
      title: 'The lamp\u2019s brass-rimmed lens',
      paragraphs: [
        'A thick, cold glass lens in a brass ring. It is exactly the size of the empty eye in the great lamp.',
        'The lamp will burn without it, but the beam will not focus.'
      ],
      footnote: 'Hold it, then click the great lamp.',
      icon: ICONS.lens,
      usable: true
    },
    log: {
      key: 'log',
      name: 'Log',
      kicker: 'From the sea chest',
      title: 'The keeper\u2019s last entry',
      paragraphs: [
        '"The light keeps what the dark hides."',
        'The lamp is blind without its eye. Wake the lamp, set the lens, then read the door \u2014 from the lintel down.'
      ],
      footnote: 'The ink is still tacky. Whoever wrote this left in a hurry.',
      icon: ICONS.log,
      paper: true
    }
  };

  function hintsFor(f, hasItem) {
    if (!f.drawerOpen) {
      if (!f.noteTaken) {
        return [
          'Something pale is lying on the work desk, catching the desk lamp.',
          'Read the folded note on the desk. It names what the drawer wants \u2014 and what its wheels take off.'
        ];
      }
      return [
        'The note asks for the dead hour, the flood mark, and the lamp\u2019s number \u2014 each turned back by one.',
        'The clock stopped at 02:15 \u2014 take the hour, 2. The tide chart circles the flood mark 5. The lamp plate reads LAMP No. 7. One tooth short on each wheel: ' + CODES.drawer.split('').join(', ') + '.',
        'Drawer code: ' + codeHint(CODES.drawer) + '.'
      ];
    }
    if (!f.chestOpen) {
      if (!hasItem('halfnote')) {
        return [
          'The drawer is open. Look inside it.',
          'Click the ceramic fuse and the torn half note in the open drawer to pocket them.',
          'Take the half note from the drawer; the chest wants the years between the first stone and this storm.'
        ];
      }
      return [
        'The half note says: not the year they raised me, nor the year they mended me. Count the years the light has burned, from the first stone to this storm.',
        'The plaque above the door reads EST. 1871 \u2014 the first stone. The small stamp on the lamp reads REBUILT 1901 \u2014 mended, not raised. The calendar says 2026. Subtract 2026 \u2212 1871.',
        'Chest combination: ' + codeHint(CODES.chest) + '.'
      ];
    }
    if (!f.lampPowered) {
      if (!hasItem('fuse')) {
        return [
          'The breaker box has an empty fuse socket. The open drawer held a fuse.',
          'Click the ceramic fuse in the open drawer to pocket it, then hold it and click the breaker box.',
          'Take the fuse from the drawer, select it in your inventory, then click the breaker box beside the lamp.'
        ];
      }
      return [
        'The breaker box has an empty fuse socket. The drawer held a fuse.',
        'Open your pockets, click the fuse, and hold it. Then click the breaker box.',
        'Select the fuse in your inventory, then click the breaker box beside the lamp.'
      ];
    }
    if (!f.lampOn) {
      return [
        'The lamp burns, but its light is scattered and thin. It has no eye.',
        'The sea chest held a brass-rimmed lens. Click it in your pockets and hold it, then click the great lamp.',
        'Select the lens in your inventory, then click the great lamp to seat it.'
      ];
    }
    if (!f.doorOpen) {
      return [
        'The keeper\u2019s log says the light keeps what the dark hides \u2014 and how to read what it writes.',
        'With the lamp burning, look at the door. Three digits glow at different heights. Read them from the lintel down, top to bottom.',
        'Top digit ' + CODES.door.charAt(0) + ', middle ' + CODES.door.charAt(1) + ', bottom ' + CODES.door.charAt(2) + ' \u2014 door code: ' + codeHint(CODES.door) + '.'
      ];
    }
    return ['The light is kept. The ship is safe.'];
  }

  function objectiveFor(flags) {
    if (flags.doorOpen) { return 'The door is open. The light is kept.'; }
    if (flags.lampOn) { return 'The beam writes <strong>three numbers</strong> on the door. Read them <strong>top to bottom</strong>.'; }
    if (flags.lampPowered) { return 'The lamp burns dimly. It needs its <strong>lens</strong>.'; }
    if (flags.chestOpen) { return 'A lens and a log. Power the lamp, then fit its <strong>eye</strong>.'; }
    if (flags.drawerOpen) { return 'Half a note and a fuse. The chest counts <strong>years from the first stone</strong>.'; }
    if (flags.noteTaken) { return 'The note names <strong>three numbers</strong> \u2014 then one tooth back on each wheel.'; }
    return 'The main lamp is dead. Relight it before the ship reaches the rocks.';
  }

  function toothBack(code) {
    return code.split('').map(function (digit, index) {
      var before = String((Number(digit) + 1) % 10);
      return before + '\u2192' + code.charAt(index);
    }).join(' \u00b7 ');
  }

  function notebookFor(f, hasItem) {
    var hasHalfNote = hasItem('halfnote') || f.chestOpen;
    var hasLog = hasItem('log') || f.chestOpen;
    var clockSeen = !!f.clockSeen || !!f.drawerOpen;
    var tideSeen = !!f.tideSeen || !!f.drawerOpen;
    var lampSeen = !!f.lampSeen || !!f.lampPowered || !!f.lampOn;
    var plaqueSeen = !!f.plaqueSeen || !!f.chestOpen;
    var calendarSeen = !!f.calendarSeen || !!f.chestOpen;
    var drawerReady = clockSeen && tideSeen && lampSeen;
    var chestReady = hasHalfNote && plaqueSeen && calendarSeen;
    var beamSeen = !!f.lampOn || !!f.doorOpen;
    var drawerClues = [];
    if (f.noteTaken) { drawerClues.push(['Desk note', 'one tooth short on every wheel']); }
    if (clockSeen) { drawerClues.push(['Stopped clock', '02:15 \u2014 the hour is 2']); }
    if (tideSeen) { drawerClues.push(['Tide chart', 'flood mark 5']); }
    if (lampSeen) { drawerClues.push(['Lamp plate', 'LAMP No. 7']); }
    var chestClues = [];
    if (plaqueSeen) { chestClues.push(['Door plaque', 'EST. 1871 \u2014 the year the tower was raised']); }
    if (calendarSeen) { chestClues.push(['Calendar', 'December 2026 \u2014 the storm is marked in red']); }
    if (lampSeen) { chestClues.push(['Lamp stamp', 'REBUILT 1901 \u2014 mended, not raised']); }
    if (hasHalfNote) { chestClues.push(['Half note', 'count years from the first stone to this storm']); }
    var doorClues = [];
    if (hasLog) { doorClues.push(['Keeper\u2019s log', 'Wake the lamp, set the lens, read the door from the lintel down.']); }
    if (beamSeen) { doorClues.push(['The beam', 'Three digits, written at three heights.']); }
    var locks = [
      {
        id: 'drawer', roman: 'I', name: 'Work drawer', open: !!f.drawerOpen,
        clues: drawerClues,
        formula: (f.drawerOpen || (f.noteTaken && drawerReady)) ? toothBack(CODES.drawer) : '',
        code: f.drawerOpen ? CODES.drawer : null,
        empty: 'The note on the desk might start this thread.'
      },
      {
        id: 'chest', roman: 'II', name: 'Sea chest', open: !!f.chestOpen,
        clues: chestClues,
        formula: (f.chestOpen || chestReady) ? '2026 \u2212 1871' : '',
        code: f.chestOpen ? CODES.chest : null,
        empty: hasHalfNote
          ? 'The half note counts years: find the first stone and this storm.'
          : 'The sea chest still keeps its half of the secret.'
      },
      {
        id: 'door', roman: 'III', name: 'Last door', open: !!f.doorOpen,
        clues: doorClues,
        formula: f.doorOpen
          ? 'top ' + CODES.door.charAt(0) + ' \u2192 middle ' + CODES.door.charAt(1) + ' \u2192 bottom ' + CODES.door.charAt(2)
          : (hasLog && beamSeen ? 'read top \u2192 bottom' : ''),
        code: f.doorOpen ? CODES.door : null,
        empty: 'The last door has not spoken yet.'
      }
    ];
    var found = [];
    if (f.noteTaken) { found.push('Desk Note'); }
    if (f.drawerLooted || hasItem('fuse') || f.lampPowered) { found.push('Fuse'); }
    if (hasItem('halfnote')) { found.push('Half Note'); }
    if (f.chestOpen || hasItem('log')) { found.push('Keeper\u2019s Log'); }
    if (f.chestOpen) { found.push('Lens'); }
    var openCount = locks.filter(function (lock) { return lock.open; }).length;
    return {
      openCount: openCount,
      locks: locks,
      found: found,
      intro: 'Every lock has a reason. Everything the room has told you so far is written here.'
    };
  }

  LR.PUZZLES = {
    codes: CODES,
    codeHint: codeHint,
    codeSpaced: codeSpaced,
    items: ITEMS,
    icons: ICONS,
    hintsFor: hintsFor,
    objectiveFor: objectiveFor,
    notebookFor: notebookFor
  };
})();
