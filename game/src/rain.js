/* The Lamp Room — rain on the round window, and the storm's occasional
   lightning. Drawn on a small canvas, clipped by CSS to the glass. */
(function () {
  'use strict';

  var LR = window.LampRoom = window.LampRoom || {};

  function startRain(canvas, flashElement) {
    if (!canvas || !canvas.getContext) { return { flash: function () {} }; }
    var ctx = canvas.getContext('2d');
    var width = 280;
    var height = 280;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.scale(dpr, dpr);

    var drops = [];
    for (var i = 0; i < 78; i++) {
      drops.push({
        x: Math.random() * (width + 60) - 30,
        y: Math.random() * height,
        len: 5 + Math.random() * 12,
        speed: 120 + Math.random() * 180,
        wind: 18 + Math.random() * 22,
        alpha: 0.12 + Math.random() * 0.3
      });
    }

    var beads = [];
    for (var b = 0; b < 15; b++) {
      beads.push({
        x: 16 + Math.random() * (width - 32),
        y: 24 + Math.random() * (height - 48),
        r: 0.7 + Math.random() * 1.7,
        a: 0.1 + Math.random() * 0.18
      });
    }

    var last = 0;
    var running = true;

    function draw(now) {
      if (!running) { return; }
      var dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      ctx.clearRect(0, 0, width, height);

      for (var i = 0; i < drops.length; i++) {
        var d = drops[i];
        d.y += d.speed * dt;
        d.x += d.wind * dt;
        if (d.y > height + 14 || d.x > width + 30) {
          d.y = -16 - Math.random() * 40;
          d.x = Math.random() * (width + 60) - 40;
        }
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - d.wind * 0.09, d.y + d.len);
        ctx.strokeStyle = 'rgba(185, 224, 226, ' + d.alpha + ')';
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }

      for (var j = 0; j < beads.length; j++) {
        var bead = beads[j];
        ctx.beginPath();
        ctx.arc(bead.x, bead.y, bead.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(206, 238, 238, ' + bead.a + ')';
        ctx.fill();
      }

      window.requestAnimationFrame(draw);
    }

    window.requestAnimationFrame(function (now) {
      last = now;
      draw(now);
    });

    var flashTimer = null;
    function flash() {
      if (!flashElement) { return; }
      flashElement.classList.remove('on');
      void flashElement.offsetWidth;
      flashElement.classList.add('on');
      window.setTimeout(function () {
        if (LR.Audio) { LR.Audio.play('thunder'); }
      }, 260 + Math.random() * 420);
    }

    function schedule() {
      flashTimer = window.setTimeout(function () {
        if (!document.hidden) { flash(); }
        schedule();
      }, 11000 + Math.random() * 13000);
    }
    schedule();
    window.setTimeout(flash, 4800);

    document.addEventListener('visibilitychange', function () {
      running = !document.hidden;
      if (running) { window.requestAnimationFrame(draw); }
    });

    return {
      flash: flash,
      stop: function () {
        running = false;
        if (flashTimer) { window.clearTimeout(flashTimer); }
      }
    };
  }

  LR.Rain = { start: startRain };
})();
