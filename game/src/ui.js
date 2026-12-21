/* The Lamp Room — the player-facing shell: pockets, paper close-ups, hints,
   the objective line and the victory card. */
(function () {
  'use strict';

  var LR = window.LampRoom = window.LampRoom || {};

  function esc(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function createUI(options) {
    var state = options.state;
    var inventoryEl = document.getElementById('inventory');
    var toastEl = document.getElementById('toast');
    var objectiveEl = document.getElementById('objective');
    var timerEl = document.getElementById('timer');
    var modalLayer = document.getElementById('modal-layer');
    var winEl = document.getElementById('win');
    var winTime = document.getElementById('win-time');
    var winHints = document.getElementById('win-hints');
    var toastTimer = null;
    var timerHandle = null;
    var cardEsc = null;
    var seenItems = {};

    function toast(text, duration) {
      if (!text) { return; }
      toastEl.textContent = text;
      toastEl.classList.add('show');
      if (toastTimer) { window.clearTimeout(toastTimer); }
      toastTimer = window.setTimeout(function () {
        toastEl.classList.remove('show');
      }, duration || 4300);
    }

    function formatTime(seconds) {
      var m = Math.floor(seconds / 60);
      var s = seconds % 60;
      return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
    }

    function renderInventory() {
      var slots = Math.max(5, state.inventory.length);
      var html = '';
      for (var i = 0; i < slots; i++) {
        var id = state.inventory[i];
        if (!id) {
          html += '<div class="slot empty" aria-hidden="true"></div>';
          continue;
        }
        var item = LR.PUZZLES.items[id];
        if (!item) { continue; }
        var selected = state.selected === id;
        var fresh = !seenItems[id];
        html += '<button class="slot filled' + (selected ? ' selected' : '') + (fresh ? ' pop' : '') + '" type="button" data-item="' + id + '"' +
          ' aria-label="' + esc(item.name) + (selected ? ', held' : '') + '" title="' + esc(item.name) + '">' +
          item.icon +
          '<span class="slot-name">' + esc(item.name) + '</span>' +
          '</button>';
      }
      state.inventory.forEach(function (id) { seenItems[id] = true; });
      inventoryEl.innerHTML = html;
      inventoryEl.querySelectorAll('[data-item]').forEach(function (button) {
        button.addEventListener('click', function () {
          LR.Audio.init();
          LR.Audio.play('click');
          openItem(button.getAttribute('data-item'));
        });
      });
    }

    function closeCard() {
      modalLayer.hidden = true;
      modalLayer.innerHTML = '';
      if (cardEsc) {
        document.removeEventListener('keydown', cardEsc);
        cardEsc = null;
      }
    }

    function openCard(html, aside) {
      modalLayer.innerHTML = html;
      modalLayer.hidden = false;
      var card = modalLayer.querySelector('.paper-card');
      card.addEventListener('click', function (event) { event.stopPropagation(); });
      modalLayer.onclick = function (event) {
        if (event.target === modalLayer) { closeCard(); }
      };
      card.querySelectorAll('[data-close]').forEach(function (button) {
        button.addEventListener('click', closeCard);
      });
      if (aside) { aside(card); }
      if (cardEsc) { document.removeEventListener('keydown', cardEsc); }
      cardEsc = function (event) {
        if (event.key === 'Escape') { event.preventDefault(); closeCard(); }
      };
      document.addEventListener('keydown', cardEsc);
      var focusTarget = card.querySelector('.paper-btn');
      if (focusTarget) { focusTarget.focus({ preventScroll: true }); }
    }

    function holdItem(id) {
      var item = LR.PUZZLES.items[id];
      if (!item || !item.usable) { return; }
      state.select(state.selected === id ? null : id);
      closeCard();
      renderInventory();
      if (state.selected === id) {
        if (id === 'fuse') {
          toast('Fuse in hand. Click the breaker box beside the great lamp.');
        } else if (id === 'lens') {
          toast('Lens in hand. Click the great lamp to seat it.');
        } else {
          toast(item.name + ' in hand.');
        }
      } else {
        toast('The ' + item.name.toLowerCase() + ' goes back into your pocket.');
      }
    }

    function openItem(id) {
      var item = LR.PUZZLES.items[id];
      if (!item) { return; }
      var paragraphs = item.paragraphs.map(function (line) {
        return '<p class="hand">' + esc(line) + '</p>';
      }).join('');
      var actions;
      if (item.usable) {
        var holdLabel = state.selected === id ? 'Put it back' : 'Hold the ' + item.name.toLowerCase();
        actions =
          '<button class="paper-btn" type="button" data-hold>' + holdLabel + '</button>' +
          '<button class="paper-btn quiet" type="button" data-close>Close</button>';
      } else {
        actions = '<button class="paper-btn" type="button" data-close>Tuck it away</button>';
      }
      var html =
        '<article class="paper-card' + (item.torn ? ' torn' : '') + '" role="dialog" aria-modal="true" aria-label="' + esc(item.title) + '">' +
          '<p class="paper-kicker">' + esc(item.kicker) + '</p>' +
          '<h2>' + esc(item.title) + '</h2>' +
          '<div class="item-art">' + item.icon + '</div>' +
          paragraphs +
          (item.footnote ? '<div class="rule"></div><p><em>' + esc(item.footnote) + '</em></p>' : '') +
          '<div class="paper-actions">' + actions + '</div>' +
        '</article>';
      openCard(html, function (card) {
        var hold = card.querySelector('[data-hold]');
        if (hold) { hold.addEventListener('click', function () { holdItem(id); }); }
      });
    }

    function showHint() {
      var text = state.nextHint();
      var html =
        '<article class="paper-card" role="dialog" aria-modal="true" aria-label="A hint from the lamp">' +
          '<p class="paper-kicker">The lamp offers a nudge</p>' +
          '<h2>Try this</h2>' +
          '<p class="hint-line">' + esc(text) + '</p>' +
          '<p><em>Hints are here if the room stalls. You do not need one to finish.</em></p>' +
          '<div class="paper-actions">' +
            '<button class="paper-btn" type="button" data-more>One more nudge</button>' +
            '<button class="paper-btn quiet" type="button" data-close>I will look again</button>' +
          '</div>' +
        '</article>';
      openCard(html, function (card) {
        card.querySelector('[data-more]').addEventListener('click', function () {
          closeCard();
          showHint();
        });
      });
    }

    function setObjective(html) {
      objectiveEl.innerHTML = html;
    }

    function startTimer() {
      if (timerHandle) { return; }
      timerHandle = window.setInterval(function () {
        timerEl.textContent = formatTime(state.elapsed());
      }, 1000);
      timerEl.textContent = formatTime(state.elapsed());
    }

    function stopTimer() {
      if (timerHandle) {
        window.clearInterval(timerHandle);
        timerHandle = null;
      }
    }

    function showWin() {
      if (!winEl.hidden) { return; }
      stopTimer();
      winTime.textContent = formatTime(state.elapsed());
      winHints.textContent = String(state.hintsUsed);
      winEl.hidden = false;
      var again = document.getElementById('win-again');
      if (again) { again.focus({ preventScroll: true }); }
    }

    function hideWin() {
      winEl.hidden = true;
    }

    function setSound(muted) {
      var button = document.getElementById('sound-btn');
      if (!button) { return; }
      button.textContent = muted ? 'Sound off' : 'Sound on';
      button.classList.toggle('muted', muted);
      button.setAttribute('aria-label', muted ? 'Unmute sound' : 'Mute sound');
    }

    document.getElementById('win-again').addEventListener('click', function () {
      window.location.reload();
    });
    document.getElementById('win-stay').addEventListener('click', hideWin);

    return {
      renderInventory: renderInventory,
      toast: toast,
      openItem: openItem,
      showHint: showHint,
      setObjective: setObjective,
      startTimer: startTimer,
      stopTimer: stopTimer,
      showWin: showWin,
      hideWin: hideWin,
      setSound: setSound,
      closeCard: closeCard,
      formatTime: formatTime
    };
  }

  LR.UI = { create: createUI };
})();
