/* The Lamp Room — all sound is synthesized here with the Web Audio API.
   No files, no network, no samples: noise, oscillators and envelopes only. */
(function () {
  'use strict';

  var LR = window.LampRoom = window.LampRoom || {};

  var ctx = null;
  var master = null;
  var ambience = null;
  var hum = null;
  var muted = false;
  var noise = null;
  var started = false;

  function makeNoise(seconds) {
    var length = Math.floor(ctx.sampleRate * seconds);
    var buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    var data = buffer.getChannelData(0);
    var last = 0;
    for (var i = 0; i < length; i++) {
      var white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    return buffer;
  }

  function begin() {
    if (ctx) {
      if (ctx.state === 'suspended') { ctx.resume(); }
      return;
    }
    var Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) { return; }
    ctx = new Ctor();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.58;
    master.connect(ctx.destination);
    noise = makeNoise(2.4);
    startRain();
  }

  function startRain() {
    if (!ctx || ambience) { return; }
    var source = ctx.createBufferSource();
    source.buffer = noise;
    source.loop = true;
    var low = ctx.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.value = 720;
    low.Q.value = 0.4;
    var high = ctx.createBiquadFilter();
    high.type = 'highpass';
    high.frequency.value = 160;
    var washGain = ctx.createGain();
    washGain.gain.value = 0.06;
    var washGust = ctx.createGain();
    washGust.gain.value = 1;
    source.connect(low);
    low.connect(high);
    high.connect(washGain);
    washGain.connect(washGust);
    washGust.connect(master);
    source.start();

    var lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.07;
    var lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.22;
    lfo.connect(lfoGain);
    lfoGain.connect(washGust.gain);
    lfo.start();

    var glassSource = ctx.createBufferSource();
    glassSource.buffer = noise;
    glassSource.loop = true;
    var glassBand = ctx.createBiquadFilter();
    glassBand.type = 'bandpass';
    glassBand.frequency.value = 2300;
    glassBand.Q.value = 0.55;
    var glassGain = ctx.createGain();
    glassGain.gain.value = 0.014;
    var glassGust = ctx.createGain();
    glassGust.gain.value = 1;
    glassSource.connect(glassBand);
    glassBand.connect(glassGain);
    glassGain.connect(glassGust);
    glassGust.connect(master);
    glassSource.start(0, 0.7);

    var glassLfo = ctx.createOscillator();
    glassLfo.type = 'sine';
    glassLfo.frequency.value = 0.11;
    var glassLfoGain = ctx.createGain();
    glassLfoGain.gain.value = 0.32;
    glassLfo.connect(glassLfoGain);
    glassLfoGain.connect(glassGust.gain);
    glassLfo.start();

    ambience = {
      source: source,
      washGain: washGain,
      glassGain: glassGain,
      low: low,
      lfo: lfo,
      glassLfo: glassLfo
    };
  }

  function tone(freq, duration, options) {
    if (!ctx) { return; }
    options = options || {};
    var now = ctx.currentTime + (options.delay || 0);
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = options.type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    if (options.to) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, options.to), now + duration);
    }
    var peak = options.gain == null ? 0.12 : options.gain;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + Math.min(0.02, duration * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(master);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  function burst(duration, cutoff, gainValue, delay) {
    if (!ctx) { return; }
    var now = ctx.currentTime + (delay || 0);
    var source = ctx.createBufferSource();
    source.buffer = noise;
    var filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(60, cutoff * 0.25), now + duration);
    var gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainValue, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start(now);
    source.stop(now + duration + 0.05);
  }

  function chime(notes, step, gainValue) {
    notes.forEach(function (note, index) {
      tone(note, 0.7, { type: 'sine', gain: gainValue, delay: index * step });
      tone(note * 2, 0.45, { type: 'sine', gain: gainValue * 0.22, delay: index * step });
    });
  }

  function startHum() {
    if (!ctx || hum) { return; }
    var a = ctx.createOscillator();
    var b = ctx.createOscillator();
    var gain = ctx.createGain();
    var filter = ctx.createBiquadFilter();
    a.type = 'sawtooth';
    a.frequency.value = 60;
    b.type = 'sine';
    b.frequency.value = 120;
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    gain.gain.value = 0.015;
    a.connect(filter);
    b.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    a.start();
    b.start();
    hum = { a: a, b: b, gain: gain };
  }

  var SFX = {
    click: function () { tone(720, 0.045, { type: 'square', gain: 0.05 }); },
    tick: function () { tone(1180, 0.03, { type: 'square', gain: 0.04 }); },
    pickup: function () {
      tone(520, 0.1, { type: 'triangle', gain: 0.09 });
      tone(780, 0.16, { type: 'sine', gain: 0.05, delay: 0.05 });
    },
    paper: function () { burst(0.22, 2200, 0.045, 0); },
    error: function () {
      tone(150, 0.22, { type: 'square', gain: 0.1 });
      tone(104, 0.28, { type: 'square', gain: 0.07, delay: 0.08 });
    },
    success: function () { chime([523.25, 659.25, 783.99], 0.09, 0.08); },
    drawer: function () {
      burst(0.36, 900, 0.07, 0);
      tone(82, 0.3, { type: 'sine', gain: 0.08, delay: 0.2 });
    },
    chest: function () {
      tone(72, 0.42, { type: 'sine', gain: 0.09 });
      burst(0.5, 640, 0.05, 0.06);
      chime([392, 523.25], 0.12, 0.05);
    },
    power: function () {
      tone(48, 1.1, { type: 'sawtooth', gain: 0.1, to: 96 });
      tone(220, 0.7, { type: 'triangle', gain: 0.06, delay: 0.15, to: 440 });
      burst(0.5, 2400, 0.05, 0.1);
      startHum();
    },
    lens: function () {
      tone(1320, 0.12, { type: 'sine', gain: 0.07 });
      tone(1760, 0.22, { type: 'sine', gain: 0.045, delay: 0.05 });
      chime([392, 523.25, 659.25], 0.13, 0.07);
      tone(62, 0.9, { type: 'sine', gain: 0.08, delay: 0.1 });
    },
    switch: function () {
      burst(0.14, 2600, 0.07, 0);
      tone(180, 0.06, { type: 'square', gain: 0.07 });
      tone(74, 0.22, { type: 'sine', gain: 0.09, delay: 0.04 });
    },
    door: function () {
      tone(260, 0.06, { type: 'square', gain: 0.05 });
      tone(90, 0.9, { type: 'sawtooth', gain: 0.06, to: 48 });
      burst(0.8, 420, 0.08, 0.12);
      tone(58, 0.6, { type: 'sine', gain: 0.12, delay: 0.55 });
      burst(1.2, 700, 0.035, 0.35);
    },
    win: function () {
      chime([392, 523.25, 659.25, 783.99, 1046.5], 0.16, 0.09);
      burst(1.6, 180, 0.06, 0.1);
    },
    thunder: function () {
      burst(1.7, 240, 0.16, 0);
      burst(0.8, 120, 0.12, 0.16);
    }
  };

  function play(name) {
    if (!ctx) { return; }
    var fn = SFX[name];
    if (fn) { fn(); }
  }

  function setMuted(value) {
    muted = Boolean(value);
    if (master) {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.linearRampToValueAtTime(muted ? 0 : 0.58, ctx.currentTime + 0.15);
    }
    if (ambience) {
      ambience.washGain.gain.linearRampToValueAtTime(muted ? 0 : 0.06, ctx.currentTime + 0.15);
      ambience.glassGain.gain.linearRampToValueAtTime(muted ? 0 : 0.014, ctx.currentTime + 0.15);
    }
  }

  function arm() {
    if (started) { return; }
    started = true;
    document.addEventListener('pointerdown', begin, { once: true, capture: true });
    document.addEventListener('keydown', begin, { once: true, capture: true });
  }

  arm();

  LR.Audio = {
    init: function () {
      arm();
      begin();
      return ctx !== null;
    },
    play: play,
    setMuted: setMuted,
    isMuted: function () { return muted; },
    toggle: function () {
      setMuted(!muted);
      return muted;
    }
  };
})();
