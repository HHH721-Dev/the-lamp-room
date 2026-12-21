/* The Lamp Room — the two lock faces: a three-digit brass keypad and a
   three-wheel combination dial. Mouse, wheel and keyboard all work. */
(function () {
  'use strict';

  var LR = window.LampRoom = window.LampRoom || {};

  var layer = null;
  var active = null;
  var keyHandler = null;

  function esc(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function setFeedback(text, tone) {
    if (!active) { return; }
    active.feedback.textContent = text || '';
    active.feedback.className = 'feedback' + (tone ? ' ' + tone : '');
  }

  function clearAuto() {
    if (active && active.autoTimer) {
      window.clearTimeout(active.autoTimer);
      active.autoTimer = null;
    }
  }

  function scheduleAutoSubmit() {
    if (!active) { return; }
    clearAuto();
    var ticket = active;
    active.autoTimer = window.setTimeout(function () {
      if (active !== ticket) { return; }
      ticket.autoTimer = null;
      submitKeypad();
    }, 160);
  }

  function close() {
    clearAuto();
    if (keyHandler) {
      document.removeEventListener('keydown', keyHandler);
      keyHandler = null;
    }
    if (layer) {
      layer.hidden = true;
      layer.innerHTML = '';
    }
    active = null;
  }

  function openLayer(html) {
    layer.innerHTML = html;
    layer.hidden = false;
    var panel = layer.querySelector('.panel');
    var closeBtn = layer.querySelector('.panel-close');
    if (closeBtn) { closeBtn.addEventListener('click', close); }
    layer.onclick = function (event) {
      if (event.target === layer) { close(); }
    };
    panel.addEventListener('click', function (event) { event.stopPropagation(); });
    return panel;
  }

  function panelHead(options, fallbackKicker) {
    return '<div class="panel-head">' +
      '<div><p class="panel-kicker">' + esc(options.kicker || fallbackKicker) + '</p><h2>' + esc(options.title) + '</h2></div>' +
      '<button class="panel-close" type="button" aria-label="Close">\u00d7</button>' +
      '</div>';
  }

  function successThenClose(callback) {
    if (!active) { return; }
    var solvedActive = active;
    solvedActive.solved = true;
    LR.Audio.play('success');
    setFeedback(solvedActive.successText || 'The lock gives way.', 'good');
    var panel = solvedActive.panel;
    panel.style.transition = 'transform .45s ease, opacity .45s ease';
    panel.style.transform = 'translateY(-8px) scale(1.015)';
    panel.style.opacity = '.5';
    var done = function () {
      if (active === solvedActive) { close(); }
      if (callback) { callback(); }
    };
    window.setTimeout(done, 620);
  }

  function fail(message) {
    if (!active) { return; }
    var failedActive = active;
    LR.Audio.play('error');
    setFeedback(message || 'Nothing gives.', 'bad');
    var display = failedActive.panel.querySelector('.display');
    if (display) {
      display.classList.add('bad');
      window.setTimeout(function () { display.classList.remove('bad'); }, 420);
    }
    var panel = failedActive.panel;
    if (panel) {
      panel.classList.remove('bad');
      void panel.offsetWidth;
      panel.classList.add('bad');
      window.setTimeout(function () { panel.classList.remove('bad'); }, 460);
    }
    if (failedActive.kind === 'keypad') {
      window.setTimeout(function () {
        if (active !== failedActive || failedActive.solved) { return; }
        failedActive.value = '';
        renderKeypad();
      }, 430);
    }
  }

  function renderKeypad() {
    if (!active || active.kind !== 'keypad') { return; }
    var cells = active.display.querySelectorAll('span');
    for (var i = 0; i < cells.length; i++) {
      cells[i].textContent = active.value.charAt(i) || '\u00b7';
    }
    if (active.onChange) { active.onChange(active.value); }
  }

  function pressDigit(key) {
    if (!active || active.kind !== 'keypad' || active.solved || active.dead) { return; }
    if (active.value.length >= active.length) { return; }
    LR.Audio.play('tick');
    active.value += key;
    renderKeypad();
    if (active.value.length === active.length) {
      scheduleAutoSubmit();
    }
  }

  function submitKeypad() {
    if (!active || active.kind !== 'keypad' || active.solved) { return; }
    clearAuto();
    if (active.dead) {
      LR.Audio.play('error');
      setFeedback('No power. The great lamp has to burn first.', 'bad');
      return;
    }
    var result = active.onSubmit(active.value);
    if (result && result.ok) {
      active.successText = result.message;
      successThenClose(active.onSolved);
    } else {
      fail(result && result.message);
    }
  }

  function handleKeypadKey(event) {
    if (!active || active.kind !== 'keypad') { return; }
    if (event.key === 'Escape') { event.preventDefault(); close(); return; }
    if (event.key === 'Enter') {
      if (event.target && event.target.closest && event.target.closest('.panel-close')) { return; }
      event.preventDefault();
      submitKeypad();
      return;
    }
    if (event.key === 'Backspace') {
      event.preventDefault();
      clearAuto();
      active.value = active.value.slice(0, -1);
      renderKeypad();
      return;
    }
    if (/^[0-9]$/.test(event.key) && !active.dead) {
      event.preventDefault();
      pressDigit(event.key);
    }
  }

  function bindKeypadButtons(panel) {
    panel.querySelectorAll('.key').forEach(function (button) {
      button.addEventListener('click', function () {
        if (!active || active.solved) { return; }
        var key = button.getAttribute('data-key');
        if (key === 'clear') {
          LR.Audio.play('tick');
          clearAuto();
          active.value = '';
          renderKeypad();
          setFeedback('');
        } else if (key === 'enter') {
          LR.Audio.play('tick');
          submitKeypad();
        } else if (active.dead) {
          LR.Audio.play('tick');
          submitKeypad();
        } else {
          pressDigit(key);
        }
      });
    });
  }

  function openKeypad(options) {
    close();
    layer = document.getElementById('lock-layer');
    active = {
      kind: 'keypad',
      length: options.length,
      value: '',
      dead: Boolean(options.dead),
      solved: false,
      autoTimer: null,
      onSubmit: options.onSubmit,
      onSolved: options.onSolved,
      onChange: options.onChange,
      successText: options.successText || 'The lock gives way.'
    };
    var cells = '';
    for (var i = 0; i < options.length; i++) { cells += '<span>\u00b7</span>'; }
    var keys = '';
    var layout = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'clear', '0', 'enter'];
    layout.forEach(function (key) {
      if (key === 'clear') {
        keys += '<button class="key clear" type="button" data-key="clear">CLEAR</button>';
      } else if (key === 'enter') {
        keys += '<button class="key enter" type="button" data-key="enter">OPEN</button>';
      } else {
        keys += '<button class="key" type="button" data-key="' + key + '">' + key + '</button>';
      }
    });
    var panel = openLayer(
      '<section class="panel keypad-panel" role="dialog" aria-modal="true" aria-label="' + esc(options.title) + '">' +
        panelHead(options, 'A brass lock') +
        '<p class="panel-note">' + esc(options.note || '') + '</p>' +
        '<div class="display' + (options.dead ? ' dead' : '') + '">' + cells + '</div>' +
        '<div class="keypad' + (options.dead ? ' disabled' : '') + '">' + keys + '</div>' +
        '<p class="feedback">' + (options.dead ? 'The keys are cold. No power reaches this lock.' : '') + '</p>' +
      '</section>'
    );
    active.panel = panel;
    active.display = panel.querySelector('.display');
    active.feedback = panel.querySelector('.feedback');

    bindKeypadButtons(panel);
    keyHandler = handleKeypadKey;
    document.addEventListener('keydown', keyHandler);

    setTimeout(function () {
      var first = panel.querySelector('.key');
      if (first) { first.focus({ preventScroll: true }); }
    }, 20);
  }

  function renderDial() {
    if (!active || active.kind !== 'dial') { return; }
    active.dials.forEach(function (dial, index) {
      var num = dial.querySelector('.num');
      num.textContent = active.value[index];
      num.classList.remove('spin');
      void num.offsetWidth;
      num.classList.add('spin');
      dial.classList.toggle('tuned', index === active.focus);
    });
  }

  function nudge(index, delta) {
    if (!active || active.solved) { return; }
    active.value[index] = (active.value[index] + delta + 10) % 10;
    active.focus = index;
    LR.Audio.play('tick');
    renderDial();
  }

  function submitDial() {
    if (!active || active.kind !== 'dial' || active.solved) { return; }
    var result = active.onSubmit(active.value.join(''));
    if (result && result.ok) {
      active.successText = result.message;
      successThenClose(active.onSolved);
    } else {
      fail(result && result.message);
    }
  }

  function bindDialWheel(wheel, index) {
    var drag = null;
    wheel.addEventListener('pointerdown', function (event) {
      if (!active || active.solved || event.button > 0) { return; }
      event.preventDefault();
      active.focus = index;
      renderDial();
      drag = { id: event.pointerId, startY: event.clientY, lastSteps: 0 };
      wheel.classList.add('dragging');
      try { wheel.setPointerCapture(event.pointerId); } catch (err) { /* older browsers */ }
    });
    wheel.addEventListener('pointermove', function (event) {
      if (!drag || event.pointerId !== drag.id) { return; }
      var steps = Math.trunc((drag.startY - event.clientY) / 16);
      if (steps !== drag.lastSteps) {
        nudge(index, steps - drag.lastSteps);
        drag.lastSteps = steps;
      }
    });
    function endDrag(event) {
      if (!drag || (event && event.pointerId !== drag.id)) { return; }
      var id = drag.id;
      drag = null;
      wheel.classList.remove('dragging');
      try { wheel.releasePointerCapture(id); } catch (err) { /* already released */ }
    }
    wheel.addEventListener('pointerup', endDrag);
    wheel.addEventListener('pointercancel', endDrag);
    wheel.addEventListener('click', function () {
      if (!active || active.solved) { return; }
      active.focus = index;
      renderDial();
    });
    wheel.addEventListener('wheel', function (event) {
      event.preventDefault();
      nudge(index, event.deltaY < 0 ? 1 : -1);
    }, { passive: false });
  }

  function handleDialKey(event) {
    if (!active || active.kind !== 'dial') { return; }
    if (event.key === 'Escape') { event.preventDefault(); close(); return; }
    if (event.key === 'Enter') {
      if (event.target && event.target.closest && event.target.closest('.panel-close')) { return; }
      event.preventDefault();
      submitDial();
      return;
    }
    if (event.key === 'ArrowLeft') { event.preventDefault(); active.focus = (active.focus + 2) % 3; renderDial(); return; }
    if (event.key === 'ArrowRight') { event.preventDefault(); active.focus = (active.focus + 1) % 3; renderDial(); return; }
    if (event.key === 'ArrowUp') { event.preventDefault(); nudge(active.focus, 1); return; }
    if (event.key === 'ArrowDown') { event.preventDefault(); nudge(active.focus, -1); return; }
    if (/^[0-9]$/.test(event.key)) {
      event.preventDefault();
      active.value[active.focus] = Number(event.key);
      active.focus = (active.focus + 1) % 3;
      LR.Audio.play('tick');
      renderDial();
    }
  }

  function openDial(options) {
    close();
    layer = document.getElementById('lock-layer');
    active = {
      kind: 'dial',
      value: [0, 0, 0],
      focus: 0,
      solved: false,
      onSubmit: options.onSubmit,
      onSolved: options.onSolved,
      successText: options.successText || 'The wheels fall into place.'
    };
    var dials = '';
    for (var i = 0; i < 3; i++) {
      dials +=
        '<div class="dial" data-dial="' + i + '">' +
          '<button type="button" data-dir="up" aria-label="Increase digit ' + (i + 1) + '">\u25b2</button>' +
          '<div class="wheel"><span class="num">0</span></div>' +
          '<button type="button" data-dir="down" aria-label="Decrease digit ' + (i + 1) + '">\u25bc</button>' +
        '</div>';
    }
    var panel = openLayer(
      '<section class="panel dial-panel" role="dialog" aria-modal="true" aria-label="' + esc(options.title) + '">' +
        panelHead(options, 'A three-wheel lock') +
        '<p class="panel-note">' + esc(options.note || '') + '</p>' +
        '<div class="dials">' + dials + '</div>' +
        '<button class="try-btn" type="button">Turn the lock</button>' +
        '<p class="feedback"></p>' +
      '</section>'
    );
    active.panel = panel;
    active.dials = Array.prototype.slice.call(panel.querySelectorAll('.dial'));
    active.feedback = panel.querySelector('.feedback');

    active.dials.forEach(function (dial, index) {
      dial.querySelector('[data-dir="up"]').addEventListener('click', function () { nudge(index, 1); });
      dial.querySelector('[data-dir="down"]').addEventListener('click', function () { nudge(index, -1); });
      bindDialWheel(dial.querySelector('.wheel'), index);
    });

    panel.querySelector('.try-btn').addEventListener('click', submitDial);

    keyHandler = handleDialKey;
    document.addEventListener('keydown', keyHandler);
    renderDial();

    setTimeout(function () {
      var first = panel.querySelector('[data-dir="up"]');
      if (first) { first.focus({ preventScroll: true }); }
    }, 20);
  }

  LR.Locks = {
    openKeypad: openKeypad,
    openDial: openDial,
    close: close,
    isOpen: function () { return active !== null; }
  };
})();
