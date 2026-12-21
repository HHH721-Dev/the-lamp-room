/* The Lamp Room — one small state object: what is in your pockets, which locks
   have opened, and how far the hint chain has gone. */
(function () {
  'use strict';

  var LR = window.LampRoom = window.LampRoom || {};

  function createState() {
    var state = {
      inventory: [],
      selected: null,
      flags: {
        noteTaken: false,
        drawerOpen: false,
        drawerLooted: false,
        chestOpen: false,
        lampOn: false,
        doorOpen: false,
        won: false
      },
      hintStep: 0,
      hintsUsed: 0,
      startedAt: Date.now()
    };

    function hasItem(id) {
      return state.inventory.indexOf(id) !== -1;
    }

    function addItem(id) {
      if (!LR.PUZZLES.items[id] || hasItem(id)) { return false; }
      state.inventory.push(id);
      return true;
    }

    function removeItem(id) {
      var at = state.inventory.indexOf(id);
      if (at === -1) { return false; }
      state.inventory.splice(at, 1);
      if (state.selected === id) { state.selected = null; }
      return true;
    }

    function select(id) {
      state.selected = id && hasItem(id) ? id : null;
      return state.selected;
    }

    function setFlag(name, value) {
      state.flags[name] = value;
      if (name === 'drawerOpen' || name === 'chestOpen' || name === 'lampOn') {
        state.hintStep = 0;
      }
    }

    function elapsed() {
      return Math.max(0, Math.floor((Date.now() - state.startedAt) / 1000));
    }

    function nextHint() {
      var list = LR.PUZZLES.hintsFor(state);
      var text = list[Math.min(state.hintStep, list.length - 1)];
      state.hintStep += 1;
      state.hintsUsed += 1;
      return text;
    }

    return {
      flags: state.flags,
      inventory: state.inventory,
      get selected() { return state.selected; },
      get hintsUsed() { return state.hintsUsed; },
      get hintStep() { return state.hintStep; },
      hasItem: hasItem,
      addItem: addItem,
      removeItem: removeItem,
      select: select,
      isSelected: function (id) { return state.selected === id; },
      setFlag: setFlag,
      elapsed: elapsed,
      nextHint: nextHint
    };
  }

  LR.createState = createState;
})();
