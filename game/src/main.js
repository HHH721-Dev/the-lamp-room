/* The Lamp Room — the keeper's night: wire the room, run the three locks,
   and keep the light. */
(function () {
  'use strict';

  var LR = window.LampRoom = window.LampRoom || {};
  var stage = null;
  var sceneEl = null;
  var state = null;
  var scene = null;
  var ui = null;
  var rain = null;

  function fitStage() {
    var scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
    stage.style.setProperty('--scale', String(Math.max(0.3, scale)));
  }

  function refreshObjective() {
    ui.setObjective(LR.PUZZLES.objectiveFor(state.flags));
    refreshTracker();
  }

  function refreshTracker() {
    var tracker = document.getElementById('lock-tracker');
    if (!tracker || !state) { return; }
    var order = ['drawer', 'chest', 'door'];
    var open = {
      drawer: !!state.flags.drawerOpen,
      chest: !!state.flags.chestOpen,
      door: !!state.flags.doorOpen
    };
    var count = 0;
    var next = null;
    var codes = { drawer: LR.PUZZLES.codes.drawer, chest: LR.PUZZLES.codes.chest, door: LR.PUZZLES.codes.door };
    order.forEach(function (id) {
      if (open[id]) { count += 1; }
      if (!open[id] && !next) { next = id; }
    });
    var countEl = document.getElementById('locks-open');
    if (countEl) { countEl.textContent = String(count); }
    tracker.querySelectorAll('li[data-lock]').forEach(function (item, index) {
      var id = item.getAttribute('data-lock');
      item.classList.toggle('done', open[id]);
      item.classList.toggle('now', id === next);
      item.classList.toggle('lit', id === 'door' && id === next && !!state.flags.lampOn);
      var mark = item.querySelector('.tracker-mark');
      if (mark) { mark.textContent = open[id] ? '\u2713' : String(index + 1); }
      var codeEl = item.querySelector('.tracker-code');
      if (codeEl) {
        codeEl.textContent = open[id] ? codes[id] : '';
        codeEl.hidden = !open[id];
      }
      item.setAttribute('aria-label', (item.querySelector('.tracker-name') || { textContent: id }).textContent +
        (open[id] ? ', open, code ' + codes[id] : (id === next ? ', next' : ', sealed')));
    });
    tracker.setAttribute('aria-label', 'Lock progress: ' + count + ' of 3 open');
  }

  function refreshHintButton() {
    var button = document.getElementById('hint-btn');
    if (!button || !state) { return; }
    var ready = state.isStalled() || state.hintStep > 0;
    button.classList.toggle('ready', ready);
    button.setAttribute('title', ready
      ? 'Ask the lamp for a nudge'
      : 'Hints wake once the room has been still for a moment');
  }

  function collectDrawerItem(which) {
    if (!state.flags.drawerOpen) { return; }
    var id = which === 'fuse' ? 'fuse' : 'halfnote';
    if (!state.hasItem(id)) {
      state.addItem(id);
      scene.takeDrawerItem(id === 'fuse' ? 'fuse' : 'halfnote');
      ui.renderInventory();
      LR.Audio.play('pickup');
      if (id === 'fuse') {
        ui.toast('A 30A ceramic fuse. The breaker box beside the great lamp has an empty socket.');
        refreshObjective();
      } else {
        ui.toast('Half a note, torn along the fold. The other half is gone.');
        ui.openItem('halfnote');
      }
      state.markProgress();
      if (state.hasItem('fuse') && state.hasItem('halfnote')) {
        state.setFlag('drawerLooted', true);
      }
    }
  }

  var actions = {
    note: function () {
      if (state.flags.noteTaken) { return; }
      state.setFlag('noteTaken', true);
      state.addItem('note');
      scene.takeNote();
      ui.renderInventory();
      LR.Audio.play('paper');
      ui.toast('You unfold the keeper\u2019s note.');
      refreshObjective();
      ui.openItem('note');
    },

    clock: function () {
      state.setFlag('clockSeen', true);
      ui.toast('The clock stopped in the storm. The hour hand hangs just past two.');
    },

    tide: function () {
      state.setFlag('tideSeen', true);
      ui.toast('The tide table circles a flood mark at five.');
    },

    calendar: function () {
      state.setFlag('calendarSeen', true);
      ui.toast('December 2026. The storm is marked in red.');
    },

    plaque: function () {
      state.setFlag('plaqueSeen', true);
      ui.toast('EST. 1871 \u2014 the year the tower was raised.');
    },

    window: function () {
      ui.toast('Rain, and the sea running high. Out past the rocks, a ship\u2019s lantern answers the storm.');
    },

    lamp: function () {
      state.setFlag('lampSeen', true);
      if (state.flags.lampOn) {
        ui.toast('The lens is warm. The beam holds steady on the door.');
        return;
      }
      if (!state.flags.lampPowered) {
        if (state.isSelected('lens')) {
          ui.toast('The lamp is cold. It needs power before the lens.');
        } else {
          ui.toast('The great lamp is cold and dark. Its lens socket is empty. A brass plate reads LAMP No. 7; below it, a smaller stamp: REBUILT 1901.');
        }
        return;
      }
      if (state.isSelected('lens')) {
        state.removeItem('lens');
        state.select(null);
        ui.renderInventory();
        state.setFlag('lampOn', true);
        scene.setLampOn(true);
        scene.setDoorDisplay('\u00b7 \u00b7 \u00b7', false);
        LR.Audio.play('lens');
        ui.toast('The lens clicks home. The light gathers, sharpens, and writes three numbers on the door.');
        refreshObjective();
        window.setTimeout(function () { rain.flash(); }, 500);
        return;
      }
      if (state.hasItem('lens')) {
        LR.Audio.play('click');
        ui.toast('The lamp burns, but the beam is scattered. Click the lens in your pocket, hold it, then click the lamp.');
      } else {
        ui.toast('The lamp burns dimly, its beam scattering without a lens.');
      }
    },

    drawer: function () {
      if (state.flags.drawerOpen) {
        ui.toast(state.flags.drawerLooted
          ? 'The drawer is open and empty.'
          : 'The drawer is open. Take what is inside.');
        return;
      }
      LR.Locks.openKeypad({
        kicker: 'Lock I \u00b7 the work drawer',
        title: 'Drawer Keypad',
        note: 'Three digits. The desk note names what to look for \u2014 and what each wheel takes off.',
        length: 3,
        onSubmit: function (value) {
          if (value === LR.PUZZLES.codes.drawer) {
            return { ok: true, message: 'The bolt slides back.' };
          }
          return { ok: false, message: 'The drawer stays shut. Read the note again \u2014 every wheel is one tooth short.' };
        },
        onSolved: function () {
          state.setFlag('drawerOpen', true);
          scene.openDrawer(true);
          LR.Audio.play('drawer');
          ui.toast('The drawer slides open: a ceramic fuse and half a torn note.');
          refreshObjective();
        }
      });
    },

    'drawer-fuse': function () {
      collectDrawerItem('fuse');
    },

    'drawer-halfnote': function () {
      collectDrawerItem('halfnote');
    },

    chest: function () {
      if (state.flags.chestOpen) {
        ui.toast('The chest is open and empty.');
        return;
      }
      LR.Locks.openDial({
        kicker: 'Lock II \u00b7 the sea chest',
        title: 'Combination Chest',
        note: 'Three brass wheels. The half note counts years \u2014 from the first stone to this storm.',
        onSubmit: function (value) {
          if (value === LR.PUZZLES.codes.chest) {
            return { ok: true, message: 'The wheels drop with a clunk.' };
          }
          return { ok: false, message: 'The lid does not move. The first stone is the plaque, not the rebuild stamp.' };
        },
        onSolved: function () {
          state.setFlag('chestOpen', true);
          scene.openChest(true);
          scene.showChestCode(LR.PUZZLES.codes.chest);
          state.addItem('log');
          state.addItem('lens');
          ui.renderInventory();
          LR.Audio.play('chest');
          ui.toast('The lid lifts. Inside: the keeper\u2019s last log and a brass-rimmed lens.');
          refreshObjective();
          window.setTimeout(function () { ui.openItem('log'); }, 520);
        }
      });
    },

    breaker: function () {
      if (state.flags.lampOn) {
        ui.toast('The breaker hums. The lamp draws a steady thirty amps.');
        return;
      }
      if (state.flags.lampPowered) {
        ui.toast('The breaker hums. The lamp glows, but its beam is still thin and scattered.');
        return;
      }
      if (!state.hasItem('fuse')) {
        LR.Audio.play('error');
        ui.toast('An empty fuse socket. No power reaches the great lamp.');
        return;
      }
      if (!state.isSelected('fuse')) {
        LR.Audio.play('click');
        ui.toast('The fuse is in your pocket. Click it, hold it, then click the breaker box.');
        return;
      }
      state.removeItem('fuse');
      state.select(null);
      ui.renderInventory();
      state.setFlag('lampPowered', true);
      scene.setLampPowered(true);
      scene.setDoorDisplay('\u00b7 \u00b7 \u00b7', false);
      LR.Audio.play('switch');
      LR.Audio.play('power');
      ui.toast('The fuse snaps in. The great lamp hums and glows, but its light is thin and scattered.');
      refreshObjective();
      window.setTimeout(function () { rain.flash(); }, 850);
    },

    door: function () {
      if (state.flags.doorOpen) {
        ui.toast('The door stands open. Cold air and the sound of the sea come in.');
        return;
      }
      if (!state.flags.lampOn) {
        LR.Locks.openKeypad({
          kicker: 'Lock III \u00b7 the last door',
          title: 'Door Keypad',
          note: state.flags.lampPowered
            ? 'The display is dark. The lamp\u2019s beam is too scattered to read.'
            : 'The display is dark. The keys are cold.',
          length: 3,
          dead: true,
          onSubmit: function () { return { ok: false, message: 'No power.' }; }
        });
        return;
      }
      LR.Locks.openKeypad({
        kicker: 'Lock III \u00b7 the last door',
        title: 'Door Keypad',
        note: 'Three digits, written in light on the door. The keeper\u2019s log says how to read them.',
        length: 3,
        onChange: function (value) {
          var shown = value.padEnd(3, '\u00b7').split('').join(' ');
          scene.setDoorDisplay(shown, false);
        },
        onSubmit: function (value) {
          if (value === LR.PUZZLES.codes.door) {
            return { ok: true, message: 'The lock releases.' };
          }
          return { ok: false, message: 'The door holds. Read the beam from the lintel down.' };
        },
        onSolved: function () {
          state.setFlag('doorOpen', true);
          scene.openDoor(true);
          scene.setDoorDisplay(LR.PUZZLES.codeSpaced(LR.PUZZLES.codes.door), false);
          LR.Audio.play('door');
          ui.toast('The door swings inward. The light goes out over the water.');
          refreshObjective();
          window.setTimeout(function () {
            state.setFlag('won', true);
            LR.Audio.play('win');
            ui.showWin();
          }, 1500);
        }
      });
    }
  };

  function bindScene() {
    sceneEl.addEventListener('click', function (event) {
      var target = event.target.closest('[data-action]');
      if (!target) { return; }
      var action = actions[target.getAttribute('data-action')];
      if (!action) { return; }
      if (target.getAttribute('data-action') === 'note' && state.flags.noteTaken) { return; }
      LR.Audio.play('click');
      action();
    });

    sceneEl.addEventListener('keydown', function (event) {
      if (event.key !== 'Enter' && event.key !== ' ' && event.key !== 'Spacebar') { return; }
      var target = event.target.closest('[data-action]');
      if (!target) { return; }
      event.preventDefault();
      var action = actions[target.getAttribute('data-action')];
      if (action) { action(); }
    });
  }

  function bindHud() {
    document.getElementById('hint-btn').addEventListener('click', function () {
      LR.Locks.close();
      if (!state.isStalled() && state.hintStep === 0) {
        LR.Audio.play('click');
        ui.toast('Let the room speak first. Look around for a moment.');
        return;
      }
      ui.showHint();
    });

    refreshHintButton();
    window.setInterval(refreshHintButton, 1000);

    document.getElementById('notes-btn').addEventListener('click', openNotebook);
    document.addEventListener('keydown', function (event) {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) { return; }
      if (event.key !== 'n' && event.key !== 'N') { return; }
      var modal = document.getElementById('modal-layer');
      if (modal && !modal.hidden) { return; }
      if (LR.Locks.isOpen()) { return; }
      openNotebook();
    });

    document.getElementById('sound-btn').addEventListener('click', function () {
      LR.Audio.init();
      var muted = LR.Audio.toggle();
      ui.setSound(muted);
      if (!muted) { LR.Audio.play('click'); }
    });

    window.addEventListener('resize', fitStage);
  }

  function openNotebook() {
    var win = document.getElementById('win');
    if (win && !win.hidden) { return; }
    LR.Locks.close();
    LR.Audio.init();
    LR.Audio.play('click');
    ui.openNotebook();
  }

  function boot() {
    stage = document.getElementById('stage');
    sceneEl = document.getElementById('scene');
    fitStage();

    scene = LR.Scene.build(sceneEl);
    state = LR.createState();
    ui = LR.UI.create({ state: state });
    rain = LR.Rain.start(document.getElementById('rain'), document.getElementById('flash'));

    bindScene();
    bindHud();
    ui.renderInventory();
    refreshObjective();
    ui.startTimer();
    ui.setSound(LR.Audio.isMuted());

    window.setTimeout(function () {
      ui.toast('Rain, a dead lamp, and a locked door. Click what catches the light.');
    }, 900);

    /* A small, honest hook for automated play-tests; it is not used by the game. */
    window.__lamp = {
      state: state,
      scene: scene,
      ui: ui,
      actions: actions,
      refreshHintButton: refreshHintButton,
      refreshTracker: refreshTracker,
      openNotebook: openNotebook,
      collectDrawerItem: collectDrawerItem,
      refreshObjective: refreshObjective
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
