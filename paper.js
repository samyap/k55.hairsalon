/* Paper stop motion. Everything is cut paper drawn on <canvas>, 8 pictures a second, and every piece is nudged a little
   between pictures, the way real stop motion wobbles. No video and no photos to load.
   Paper.figure(canvas) = the model whose hair is cut, permed and coloured;  Paper.tool(canvas) = one salon tool. */
(function () {
  var FPS = 8, still = matchMedia('(prefers-reduced-motion: reduce)').matches, paused = still, tick = 0, all = [];
  var INK = '#2b1b2e', RED = '#e5482d', YEL = '#f5c63c', PINK = '#f4b6be', WHITE = '#fcfbf8', STEEL = '#dfe6e8', STEEL2 = '#b9c6ca', TEAL = '#1f5f5b';
  var SKIN = '#f2c7a5', SKIN2 = '#e2ab88';
  var HAIR = {
    black: ['#2a1f29', '#3d2f3b', '#1b131b'], choco: ['#6b3f2a', '#84543a', '#53301f'], ash: ['#b59a7c', '#cbb294', '#9b8166'],
    copper: ['#c65a26', '#de7539', '#a5461a'], rose: ['#cf6f86', '#e28ea0', '#b1556c'], blue: ['#2f4b86', '#4466a8', '#22386a']
  };
  var CUT = { pixie: 318, bob: 405, lob: 490, long: 640 }, WAVE = { straight: 0, wave: .5, curl: 1 };
  function rnd(a, b) { var x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(t) { return Math.max(0, Math.min(1, t)); }

  /* one piece of paper: shadow, colour, pale cut edge; jig = which piece it is, so each wobbles its own way */
  var P = { c: null, k: 1, f: 0 };
  function piece(path, fill, jig, flat) {
    var c = P.c; c.save();
    if (jig) c.translate((rnd(jig, P.f) - .5) * 2.2, (rnd(jig + 9, P.f) - .5) * 2.2);
    if (!flat) { c.shadowColor = 'rgba(43,18,36,.34)'; c.shadowBlur = 7 * P.k; c.shadowOffsetX = 1.5 * P.k; c.shadowOffsetY = 4 * P.k; }
    c.fillStyle = fill; c.fill(path); c.shadowColor = 'transparent';
    c.lineWidth = 1.1; c.strokeStyle = 'rgba(255,255,255,.26)'; c.stroke(path); c.restore();
  }
  function at(x, y, rot, s, fn) { var c = P.c; c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(s || 1, s || 1); fn(); c.restore(); }
  function poly(a) { var p = new Path2D(); a.forEach(function (q, i) { p[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); p.closePath(); return p; }
  function disc(x, y, r, n, seed) { var a = []; n = n || 22; for (var i = 0; i < n; i++) { var t = i / n * 6.283, q = r * (1 + (rnd(i, seed || 1) - .5) * .035); a.push([x + Math.cos(t) * q, y + Math.sin(t) * q]); } return poly(a); }
  function rect(x, y, w, h, r) { var p = new Path2D(); if (p.roundRect) p.roundRect(x, y, w, h, r || 0); else p.rect(x, y, w, h); return p; }
  function star(x, y, r, rot) { var a = []; for (var i = 0; i < 8; i++) { var t = i / 8 * 6.283 + (rot || 0), q = i % 2 ? r * .36 : r; a.push([x + Math.cos(t) * q, y + Math.sin(t) * q]); } return poly(a); }

  /* ---- hair: strips of paper, from the parting down to the cut ---- */
  function ribbon(pts, w0, w1) {
    var L = [], R = [], n = pts.length; if (n < 2) return new Path2D();
    for (var i = 0; i < n; i++) {
      var a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, w = lerp(w0, w1, i / (n - 1)) / 2;
      L.push([pts[i][0] - dy / d * w, pts[i][1] + dx / d * w]); R.push([pts[i][0] + dy / d * w, pts[i][1] - dx / d * w]);
    }
    R[n - 1][1] += 9;                                                        // slanted snip at the tip
    var p = new Path2D(); p.moveTo(L[0][0], L[0][1]);
    var run = function (a) { for (var i = 1; i < a.length - 1; i++) p.quadraticCurveTo(a[i][0], a[i][1], (a[i][0] + a[i + 1][0]) / 2, (a[i][1] + a[i + 1][1]) / 2); p.lineTo(a[a.length - 1][0], a[a.length - 1][1]); };
    run(L); R.reverse(); p.lineTo(R[0][0], R[0][1]); run(R); p.closePath(); return p;
  }
  function side(s, u, k, len, C, blow) {                                      // a strip on the left (s=-1) or right (s=1); u 0 = at the face, 1 = outside
    var tx = 300 + s * (92 + u * 40), ty = 285, pts = [], end = len + ((k * 7) % 3) * 9 - 8 - (len < 340 ? u * -14 : 0), i, t;
    for (i = 0; i <= 6; i++) { t = i / 6; var q = 1 - t; pts.push([q * q * (300 + s * 5) + 2 * q * t * (300 + s * (74 + u * 66)) + t * t * tx, q * q * (152 + (1 - u) * 12) + 2 * q * t * (146 + (1 - u) * 22) + t * t * ty]); }
    pts = pts.filter(function (p) { return p[1] < end; });
    for (var y = ty + 13; y <= end; y += 13) {
      var g = (y - ty) / 200;
      pts.push([tx + s * (C * 24 * Math.min(1, g * 1.6) + u * 9 * g) + C * 15 * Math.sin((y - ty) / (22 - C * 5) + k * 1.7) + (blow || 0) * g * g * 60, y]);
    }
    return pts;
  }
  function back(j, len, C, blow) {
    var x = 300 + j * 21, pts = [];
    for (var y = 210; y <= len - 6 + (Math.abs(j * 5) % 3) * 7; y += 14) { var g = (y - 210) / 260; pts.push([x + j * 4 * g + C * 14 * Math.sin((y - 210) / 19 + j) + (blow || 0) * g * g * 50, y]); }
    return pts;
  }
  var FRONT = []; [1, .66, .33, 0].forEach(function (u, i) { FRONT.push([-1, u, i * 2 + 1], [1, u, i * 2 + 2]); });
  function tone(h, k) { return HAIR[h.color][k % 3]; }
  // cutX: strips right of the scissors already have the new length
  function lenOf(h, x) { return h.cutX != null && x > h.cutX ? h.cutTo : h.len; }
  function hairBack(h) {
    if (h.len > 340 || h.cutTo > 340) for (var j = -6; j <= 6; j++) { var L = lenOf(h, 300 + j * 21); if (L > 340) piece(ribbon(back(j, L, h.curl, h.blow), 30, 24), tone(h, Math.abs(j) + 2), 40 + j); }
    piece(disc(300, 262, h.len < 340 ? 116 : 124, 26, 3), HAIR[h.color][2], 60);
  }
  function hairFront(h) {
    FRONT.forEach(function (s) { piece(ribbon(side(s[0], s[1], s[2], lenOf(h, 300 + s[0] * (92 + s[1] * 40)), h.curl, h.blow), 25, 30 - h.curl * 5), tone(h, s[2]), 70 + s[2]); });
    var n = h.fringe === 'full' ? [-3, 3, -2, 2, -1, 1, 0] : h.fringe === 'light' ? [-2.6, 2.6, -1.2, 1.2] : [];
    n.forEach(function (i, q) {
      var tip = 300 + i * 26, w = h.fringe === 'full' ? 33 : 17;
      piece(ribbon([[300 + i * 7, 158], [300 + i * 15, 172], [300 + i * 21, 200], [tip + h.curl * 5, 232], [tip + (h.blow || 0) * 12, 258 + Math.abs(i) * 3 + (q % 2) * 5]], w * .7, w), tone(h, q + 1), 90 + q);
    });
  }
  function hair(st, layer) {                                                 // two looks at once: B below the line st.y, A above it (comb or brush passing down)
    var c = P.c;
    if (!st.b) return layer(st.a);
    c.save(); c.beginPath(); c.rect(-200, st.y, 1000, 1200); c.clip(); layer(st.b); c.restore();
    c.save(); c.beginPath(); c.rect(-200, -200, 1000, st.y + 200); c.clip(); layer(st.a); c.restore();
  }

  /* ---- tools ---- */
  var T = {
    scissors: function (open) {
      [1, -1].forEach(function (s) { at(0, 0, s * open, 1, function () {
        piece(poly([[-4, -7 * s], [-150, 0], [-146, 5 * s], [0, 11 * s]]), s > 0 ? STEEL : STEEL2, 201 + s);
        piece(poly([[-6, -6 * s], [70, -20 * s], [74, -6 * s], [-2, 10 * s]]), RED, 0);
        var r = new Path2D(); r.arc(100, -24 * s, 34, 0, 6.3); r.arc(100, -24 * s, 18, 0, 6.3, true); piece(r, RED, 0);
      }); });
      piece(disc(0, 0, 7, 10), YEL, 0);
    },
    comb: function (col) { var p = new Path2D(); p.addPath(rect(-150, -26, 300, 24, 8)); for (var i = 0; i < 20; i++) p.addPath(rect(-146 + i * 15, -6, 8, 38, 2)); piece(p, col || YEL, 210); },
    brush: function (col) { piece(poly([[34, -9], [190, -20], [196, -4], [34, 9]]), WHITE, 214); piece(rect(-6, -20, 44, 40, 5), INK, 0); piece(poly([[-46, -26], [-4, -20], [-4, 20], [-50, 24], [-42, 8], [-52, -4]]), col, 215); },
    dryer: function (on) {
      piece(poly([[14, 30], [56, 24], [74, 150], [34, 156]]), INK, 220); piece(poly([[-120, -26], [-40, -42], [-40, 42], [-120, 26]]), YEL, 221); piece(disc(8, 0, 62, 26, 5), PINK, 222); piece(disc(14, 0, 30, 18, 6), WHITE, 0); piece(disc(14, 0, 13, 12, 7), RED, 0);
      if (on) for (var i = -1; i < 2; i++) { var o = (P.f * 17 + i * 31) % 60; piece(poly([[-140 - o, i * 26 - 4], [-190 - o, i * 32 - 3], [-190 - o, i * 32 + 4], [-140 - o, i * 26 + 4]]), WHITE, 224 + i); }
    },
    roller: function (col) { piece(rect(-34, -15, 68, 30, 12), col || PINK, 0); [-18, 0, 18].forEach(function (x) { piece(rect(x - 3, -15, 6, 30, 1), WHITE, 0, 1); }); },
    bowl: function (col) { piece(poly([[-78, -10], [78, -10], [52, 56], [-52, 56]]), INK, 230); var p = new Path2D(); p.ellipse(0, -10, 78, 20, 0, 0, 6.3); piece(p, STEEL, 0); p = new Path2D(); p.ellipse(0, -9, 62, 13, 0, 0, 6.3); piece(p, col, 231, 1); },
    bottle: function (col) { piece(rect(-46, -40, 92, 140, 14), col || TEAL, 235); piece(rect(-14, -72, 28, 34, 3), INK, 0); piece(poly([[-14, -90], [40, -90], [40, -78], [14, -70], [-14, -70]]), INK, 236); piece(rect(-32, 0, 64, 58, 3), WHITE, 237); piece(disc(0, 28, 15, 14), YEL, 0, 1); }
  };

  /* ---- the model ---- */
  function face(st) {
    var c = P.c, look = st.look || 0;
    var f = new Path2D('M210 262C210 186 390 186 390 262C390 342 352 408 300 413C248 408 210 342 210 262Z'); piece(f, SKIN, 0);
    piece(disc(240, 350, 19, 14, 2), PINK, 31, 1); piece(disc(360, 350, 19, 14, 4), PINK, 32, 1);
    [-1, 1].forEach(function (s) {
      var x = 300 + s * 42, y = 306;
      piece(new Path2D('M' + (x - s * 23) + ' 279Q' + (x + s * 6) + ' 262 ' + (x + s * 27) + ' 280Q' + (x + s * 6) + ' 270 ' + (x - s * 23) + ' 285Z'), HAIR.black[0], 20 + s, 1);
      if (st.blink) { piece(new Path2D('M' + (x - 25) + ' ' + y + 'Q' + x + ' ' + (y + 17) + ' ' + (x + 25) + ' ' + y + 'L' + (x + 23) + ' ' + (y + 6) + 'Q' + x + ' ' + (y + 24) + ' ' + (x - 23) + ' ' + (y + 6) + 'Z'), INK, 0, 1); return; }
      piece(new Path2D('M' + (x - 25) + ' ' + (y + 3) + 'Q' + x + ' ' + (y - 24) + ' ' + (x + 25) + ' ' + (y + 1) + 'Q' + x + ' ' + (y + 21) + ' ' + (x - 25) + ' ' + (y + 3) + 'Z'), WHITE, 0, 1);
      piece(disc(x + look * 6, y - 1, 11.5, 16), INK, 0, 1); piece(disc(x + look * 6 + 4, y - 5, 3.4, 8), WHITE, 0, 1);
      piece(new Path2D('M' + (x - 28) + ' ' + (y + 5) + 'Q' + x + ' ' + (y - 32) + ' ' + (x + 28) + ' ' + (y + 1) + 'Q' + x + ' ' + (y - 21) + ' ' + (x - 28) + ' ' + (y + 5) + 'Z'), INK, 0, 1);
    });
    piece(poly([[299, 322], [311, 348], [292, 348]]), SKIN2, 24, 1);
    if (st.mouth === 'o') piece(disc(300, 378, 10, 12), RED, 0, 1);
    else { var w = st.mouth === 'smile' ? 30 : 20, d = st.mouth === 'smile' ? 23 : 12; piece(new Path2D('M' + (300 - w) + ' 372Q300 ' + (372 + 5) + ' ' + (300 + w) + ' 372Q300 ' + (372 + d * 1.7) + ' ' + (300 - w) + ' 372Z'), RED, 25, 1); if (st.mouth === 'smile') piece(poly([[282, 376], [318, 376], [314, 381], [286, 381]]), WHITE, 0, 1); }
  }
  function drawFigure(st) {
    var tilt = (st.tilt || 0) * Math.PI / 180;
    var head = function (fn) { P.c.save(); P.c.translate(300, 470); P.c.rotate(tilt); P.c.translate(-300, -470); fn(); P.c.restore(); };
    if (st.mirror !== false) { piece(disc(300, 330, 292, 40, 8), YEL, 0); piece(disc(300, 330, 262, 40, 9), '#d5ebe6', 0); }
    head(function () { hair(st, hairBack); });
    piece(poly([[258, 380], [342, 380], [346, 520], [254, 520]]), SKIN2, 0);
    piece(new Path2D('M84 740C88 590 172 530 250 502L300 530L350 502C428 530 512 590 516 740Z'), st.cape || RED, 12);
    piece(poly([[246, 498], [300, 532], [354, 498], [366, 520], [300, 562], [234, 520]]), WHITE, 13);
    head(function () { face(st); hair(st, hairFront); if (st.over) st.over(); });
    if (st.after) st.after();
  }

  /* ---- films: frame number in, picture out ---- */
  function look(o) { return { len: CUT[o.cut], curl: WAVE[o.wave], color: o.color, fringe: o.fringe }; }
  var LONG = look({ cut: 'long', wave: 'straight', color: 'black', fringe: 'light' });
  function with_(h, o) { var r = {}; for (var k in h) r[k] = h[k]; for (k in o) r[k] = o[k]; return r; }
  // the snipped ends fall, one strip after another
  function falling(h, from, to, x0, x1, f, n) {
    FRONT.forEach(function (s) {
      var x = 300 + s[0] * (92 + s[1] * 40), t = f - (x0 - x) / (x0 - x1) * n; if (t < 0 || t > 9) return;
      var pts = side(s[0], s[1], s[2], from, h.curl).filter(function (p) { return p[1] > to; }); if (pts.length < 2) return;
      at(0, t * t * 7 + t * 5, 0, 1, function () { var m = pts[0]; at(m[0], m[1], s[0] * t * .07, 1, function () { P.c.translate(-m[0], -m[1]); piece(ribbon(pts, 30, 30), tone(h, s[2]), 150 + s[2]); }); });
    });
  }
  function snip(h, to, f, n) {                                               // scissors walk from right to left and cut
    var x = lerp(500, 90, clamp(f / n)), st = { a: with_(h, { cutX: x, cutTo: to }), look: x > 300 ? 1 : -1, mouth: f < 3 ? 'o' : '' };
    st.after = function () { falling(h, h.len, to, 500, 90, f, n); if (f <= n) at(x + 105, to + 18, .06, .95, function () { T.scissors(f % 2 ? .05 : .3); }); }; return st;
  }
  function pass(from, to, tool, f, n, col) {                                 // comb or brush travels down; above it the new look, below it the old one
    var y = lerp(150, Math.max(from.len, to.len) + 40, clamp(f / n)), st = { a: to, b: from, y: y, look: f % 6 < 3 ? -.6 : .6 };
    st.over = function () { if (f <= n) at(300 + (tool === 'brush' ? Math.sin(f * 1.6) * 95 : 0), y, tool === 'brush' ? -.25 : (f % 2 ? .04 : -.03), 1, function () { T[tool](col); }); }; return st;
  }
  var ROLL = [[-1, 250], [1, 250], [-1, 300], [1, 300], [-1, 350], [1, 350], [-1, 398], [1, 398]];
  function rollers(n) { return function () { ROLL.slice(0, n).forEach(function (r, i) { at(300 + r[0] * (r[1] < 260 ? 104 : 122), r[1], r[0] * .12 + (rnd(i, P.f) - .5) * .05, 1, function () { T.roller(i % 3 ? PINK : YEL); }); }); at(300, 176, 0, 1, function () { if (n > 4) T.roller(YEL); }); }; }
  function sparkle(f) { return function () { [[70, 170, 26], [536, 230, 32], [500, 90, 20], [96, 330, 17]].forEach(function (s, i) { if ((f + i * 2) % 6 < 4) piece(star(s[0], s[1], s[2], (f % 2) * .4), i % 2 ? RED : WHITE, 160 + i); }); }; }

  var BOB = with_(LONG, { len: CUT.bob, fringe: 'full' }), PERM = with_(BOB, { curl: 1, len: CUT.bob + 12 }), COP = with_(PERM, { color: 'copper' });
  function heroFilm(f) {                                                     // 21 seconds, then again
    f = f % 170; var st;
    if (f < 14) st = { a: LONG };
    else if (f < 50) st = snip(LONG, CUT.bob, f - 14, 26);
    else if (f < 54) st = { a: with_(BOB, { fringe: 'light' }), mouth: 'smile' };
    else if (f < 64) st = pass(with_(BOB, { fringe: 'light' }), BOB, 'comb', f - 54, 8);
    else if (f < 82) { st = { a: BOB, look: f % 8 < 4 ? -1 : 1 }; st.over = rollers(Math.min(8, Math.floor((f - 64) / 1.6))); }
    else if (f < 96) { var b = f % 2 ? -.35 : -.2, k = clamp((f - 82) / 4); st = { a: with_(BOB, { blow: b }), blink: true, over: rollers(8) }; st.after = function () { at(lerp(760, 560, k), 250, -.12 + (f % 2) * .05, .95, function () { T.dryer(k === 1); }); }; }
    else if (f < 106) { st = { a: PERM, mouth: 'o', over: rollers(Math.max(0, 8 - (f - 96))) }; }
    else if (f < 126) st = pass(PERM, COP, 'brush', f - 106, 18, HAIR.copper[0]);
    else if (f < 150) st = { a: COP, mouth: 'smile', tilt: Math.floor(f / 4) % 2 ? 3 : -3, after: sparkle(f) };
    else st = pass(COP, LONG, 'comb', f - 150, 16);
    if (!st.blink) st.blink = f % 23 === 5 || f % 23 === 6;
    return st;
  }
  function visitFilm(t) {                                                    // t 0..4, moved by scrolling
    var f = Math.floor((t % 1) * 24), w = with_(LONG, { len: CUT.lob, color: 'choco' }), st;
    if (t < 1) { st = { a: w, look: 1, mouth: f % 6 < 3 ? 'o' : 'smile', cape: TEAL }; st.after = function () { if (f < 2) return; piece(poly([[404, 40], [590, 34], [594, 168], [476, 174], [440, 214], [444, 172], [400, 168]]), WHITE, 170); if (f > 5) at(496, 108, -.2, .42, function () { T.scissors(f % 4 < 2 ? .1 : .3); }); }; }
    else if (t < 2) { st = { a: w, blink: true, mouth: 'smile', cape: WHITE }; st.over = function () { for (var i = 0; i < Math.min(26, 4 + f * 1.4); i++) { var a = -Math.PI * (.04 + .92 * ((i * .618) % 1)), q = 104 - rnd(i, 2) * 38; piece(disc(300 + Math.cos(a) * q * 1.12, 250 + Math.sin(a) * q, 24 + rnd(i, 3) * 20, 16, i), i % 4 ? WHITE : '#d5ebe6', 180 + i); } }; }
    else if (t < 3) st = snip(w, CUT.bob, f * 1.4, 22);
    else { var b = with_(BOB, { color: 'choco' }), on = f < 14; st = { a: with_(b, on ? { blow: f % 2 ? -.4 : -.2 } : {}), mouth: 'smile', blink: on, tilt: on ? 0 : 3 }; st.after = on ? function () { at(lerp(700, 560, clamp(f / 3)), 270, -.1, .95, function () { T.dryer(true); }); } : sparkle(f); }
    return st;
  }

  /* ---- clock: 8 pictures a second, only for what is on screen ---- */
  function stage(cv, W, H, draw) {
    var o = { cv: cv, on: false, dirty: true, f: 0, draw: function () {
      var r = cv.clientWidth || W, k = Math.min(2, devicePixelRatio || 1) * r / W; if (cv.width !== Math.round(W * k)) { cv.width = Math.round(W * k); cv.height = Math.round(H * k); }
      P.c = cv.getContext('2d'); P.k = k; P.f = still ? 1 : tick >> 1; P.c.setTransform(k, 0, 0, k, 0, 0); P.c.clearRect(0, 0, W, H); draw(o.f); o.dirty = false;
    } };
    new IntersectionObserver(function (e) { o.on = e[0].isIntersecting; if (o.on) o.draw(); }).observe(cv);
    new ResizeObserver(function () { o.draw(); }).observe(cv); all.push(o); return o;
  }
  var last = 0;
  requestAnimationFrame(function loop(t) {
    requestAnimationFrame(loop); if (t - last < 1000 / FPS - 4) return; last = t;
    if (!paused) { tick++; all.forEach(function (o) { if (o.on) { o.f++; o.draw(); } }); document.dispatchEvent(new CustomEvent('paper:tick', { detail: tick })); }
    else all.forEach(function (o) { if (o.on && o.dirty) o.draw(); });
  });

  window.Paper = {
    still: still, colors: HAIR, pause: function (v) { paused = v; }, get paused() { return paused; },
    hero: function (cv) { return stage(cv, 600, 740, function (f) { drawFigure(still ? { a: COP, mouth: 'smile' } : heroFilm(f)); }); },
    visit: function (cv) { var t = 0, o = stage(cv, 600, 740, function () { var s = visitFilm(t); s.mirror = true; drawFigure(s); }); o.at = function (v) { v = Math.min(3.999, Math.max(0, v)); if (Math.floor(v * 24) !== Math.floor(t * 24)) { t = v; o.dirty = true; if (paused) o.draw(); } }; return o; },
    maker: function (cv, first) {
      var now = look(first), next = null, mode = '', s0 = 0, o = stage(cv, 600, 740, function (f) {
        var st, d = f - s0;
        if (next && !paused) { var n = mode === 'snip' ? 16 : 11; st = mode === 'snip' ? snip(now, next.len, d, n) : pass(now, next, mode, d, n, mode === 'brush' ? HAIR[next.color][0] : YEL); if (d > n + (mode === 'snip' ? 8 : 0)) { now = next; next = null; st = { a: now }; } }
        else { if (next) { now = next; next = null; } st = { a: now, mouth: 'smile', tilt: still ? 0 : [0, 2, 0, -2][(f >> 3) % 4], blink: !still && f % 27 < 2 }; }
        drawFigure(st);
      });
      o.set = function (l, what) { if (next) now = next; next = look(l); mode = what === 'color' ? 'brush' : what === 'cut' && next.len < now.len ? 'snip' : 'comb'; s0 = o.f; if (paused) o.draw(); }; return o;
    },
    tool: function (cv, first) {
      var name = first, s0 = -9, o = stage(cv, 400, 400, function (f) {
        var d = f - s0, y = still || paused ? 0 : d < 3 ? [-46, 12, -5][d] : 0, w = still ? 0 : f, c = P.c; c.save(); c.translate(200, 205 + y);
        ({
          cut: function () { at(30, 0, -.5, 1.05, function () { T.scissors(w % 6 < 3 ? .34 : .05); }); for (var i = 0; i < 4; i++) { var q = (w * 9 + i * 45) % 180; at(-120 + i * 22, -20 + q, q / 40 + i, 1, function () { piece(rect(-5, -22, 10, 44), HAIR.black[i % 3], 0); }); } },
          color: function () { at(-20, 60, 0, 1.15, function () { T.bowl(HAIR.copper[1]); }); at(12 + Math.sin(w * .8) * 26, 6 + Math.abs(Math.sin(w * .8)) * -16, -.85, .95, function () { T.brush(HAIR.copper[0]); }); },
          perm: function () { [[-60, -90, 0], [50, -60, .2], [-40, -5, -.1], [62, 26, .1], [-52, 82, .15], [48, 110, -.15]].forEach(function (r, i) { at(r[0], r[1], r[2] + (w >> 1) * .5 * (i % 2 ? 1 : -1) * ((w >> 3) % 6 === i ? 1 : 0), 1.35, function () { T.roller([PINK, YEL, RED][i % 3]); }); }); },
          straight: function () { for (var i = -4; i <= 4; i++) { var cw = clamp(1 - ((w * 12) % 300) / 200 + .1), pts = []; for (var y = -160; y < 160; y += 14) pts.push([i * 26 + (y > ((w * 12) % 340) - 160 ? 12 * Math.sin(y / 15 + i) : 0), y]); piece(ribbon(pts, 26, 24), HAIR.choco[(i + 6) % 3], 300 + i); } at(0, ((w * 12) % 340) - 160, 0, .9, function () { T.comb(); }); },
          treat: function () { at(-46, 20, -.06, 1.15, function () { T.bottle(); }); [0, 1, 2].forEach(function (i) { var q = (w + i * 5) % 15; piece(new Path2D('M' + (60 + i * 34) + ' ' + (-70 + q * 12) + 'q18 26 0 36q-18 -10 0 -36Z'), i % 2 ? PINK : YEL, 310 + i); }); },
          wash: function () { at(46, -10, .05, 1.05, function () { T.dryer(true); }); },
          men: function () { at(10, 0, .5, 1, function () { T.comb(RED); }); at(-10, 60, -.35, .8, function () { T.scissors(w % 4 < 2 ? .3 : .05); }); },
          kids: function () { piece(star(-70, -60, 60, (w >> 1) * .2), YEL, 320); piece(star(84, -84, 36, -(w >> 1) * .3), RED, 321); at(10, 50, -.2, .8, function () { T.scissors(w % 4 < 2 ? .3 : .06); }); }
        }[name])(); c.restore();
      });
      o.set = function (n) { if (n === name) return; name = n; s0 = o.f; if (paused) o.draw(); }; return o;
    }
  };
})();
