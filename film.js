/* Stop motion with photographs: 26 stills of one (AI-made) model, shown 8 ticks a second. Each still is held for a few ticks
   and is nudged and re-lit a little on every second tick, like a real camera and lamp between two pictures.
   Film.play(canvas, script)  plays a script again and again;  o.once(script) plays one and stops on its last picture;
   o.at(0..1) shows a place in the script (scrolling). A script is a list of [photo, ticks, zoom, x, y]. */
(function () {
  var W = 960, H = 1116, still = matchMedia('(prefers-reduced-motion: reduce)').matches, paused = still, tick = 0, all = [], pics = {};
  function rnd(a, b) { var x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); }
  function pic(n) { if (!pics[n]) { var i = pics[n] = new Image(); i.onload = function () { all.forEach(function (o) { o.dirty = true; }); }; i.src = 'photos/' + n + '.webp'; } return pics[n]; }
  function ready(n) { var i = pic(n); return i.complete && i.naturalWidth; }
  function stage(cv, script) {
    var o = { cv: cv, on: false, dirty: true, t: 0, script: script, loop: true, last: null };
    o.now = function () { var n = o.script.reduce(function (a, s) { return a + s[1]; }, 0), t = o.loop ? o.t % n : Math.min(o.t, n - 1), i = 0; while (t >= o.script[i][1]) t -= o.script[i++][1]; return o.script[i]; };
    o.draw = function () {
      var s = o.now(); if (!ready(s[0])) { if (!o.last) return; s = o.last; } o.last = s;
      var w = cv.clientWidth, h = cv.clientHeight, k = Math.min(2, devicePixelRatio || 1); if (!w) return;
      if (cv.width !== Math.round(w * k) || cv.height !== Math.round(h * k)) { cv.width = Math.round(w * k); cv.height = Math.round(h * k); }
      var c = cv.getContext('2d'), f = still ? 0 : tick >> 1, z = (s[2] || 1) * 1.012, sc = Math.max(cv.width / W, cv.height / H) * z, j = still ? 0 : sc * 3.2;
      c.setTransform(1, 0, 0, 1, 0, 0); c.filter = still ? 'none' : 'brightness(' + (1 + (rnd(f, 3) - .5) * .022).toFixed(3) + ')';
      c.translate(cv.width / 2 + (rnd(f, 1) - .5) * j, cv.height / 2 + (rnd(f, 2) - .5) * j); c.rotate((rnd(f, 5) - .5) * (still ? 0 : .0045)); c.scale(sc, sc);
      // x, y = the point of the photo to centre on when zoomed (0..1)
      var hw = cv.width / 2 / sc, hh = cv.height / 2 / sc, x = Math.max(hw, Math.min(W - hw, (s[3] == null ? .5 : s[3]) * W)), y = Math.max(hh, Math.min(H - hh, (s[4] == null ? .5 : s[4]) * H));
      if (z < 1.02) y = h > w * .95 ? H - hh : Math.max(hh, .33 * H);         // her shoulders stay on the bottom edge; in a wide box the hair matters more
      c.drawImage(pic(s[0]), -x, -y, W, H); o.dirty = false;
    };
    o.once = function (sc) { sc.forEach(function (s) { pic(s[0]); }); o.script = paused ? [sc[sc.length - 1]] : sc; o.loop = false; o.t = 0; o.draw(); };
    o.play = function (sc) { sc.forEach(function (s) { pic(s[0]); }); o.script = sc; o.loop = true; o.t = 0; o.draw(); };
    o.at = function (v) { var n = o.script.reduce(function (a, s) { return a + s[1]; }, 0), t = Math.max(0, Math.min(n - 1, Math.floor(v * n))); o.scrub = true; if (t !== o.t) { o.t = t; o.draw(); } };
    new IntersectionObserver(function (e) { o.on = e[0].isIntersecting; if (o.on) { o.script.forEach(function (s) { pic(s[0]); }); o.draw(); } }, { rootMargin: '300px' }).observe(cv);
    new ResizeObserver(function () { o.draw(); }).observe(cv); all.push(o); return o;
  }
  var last = 0;
  requestAnimationFrame(function loop(t) {
    requestAnimationFrame(loop); if (t - last < 121) return; last = t; if (!paused) tick++;
    all.forEach(function (o) { if (!o.on) return; if (!paused) { if (!o.scrub) o.t++; o.draw(); } else if (o.dirty) o.draw(); });
  });
  window.Film = { still: still, play: stage, pause: function (v) { paused = v; }, get paused() { return paused; } };
})();
