/* Page logic: languages (data-en / data-ms / data-zh), price list, look maker, scroll film, booking to WhatsApp. */
var WA = '601137500551', lang = 'en';
var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); };
var tr = function (o) { return ' data-en="' + esc(o[0]) + '" data-ms="' + esc(o[1]) + '" data-zh="' + esc(o[2]) + '"'; };
var L = function (o) { return o[{ en: 0, ms: 1, zh: 2 }[lang]]; };

// tool, name, what is included, minutes, price
var SERVICES = [
  ['cut', ['Women\'s cut', 'Potongan wanita', '女士剪发'], ['Wash, cut and blow-dry', 'Cuci, gunting dan blow', '洗、剪、吹'], 60, 'RM68'],
  ['men', ['Men\'s cut', 'Potongan lelaki', '男士剪发'], ['Wash, cut and styling', 'Cuci, gunting dan gaya', '洗、剪、造型'], 40, 'RM45'],
  ['kids', ['Kids\' cut', 'Potongan kanak-kanak', '儿童剪发'], ['Age 12 and below', '12 tahun ke bawah', '12 岁及以下'], 30, 'RM30'],
  ['color', ['Full colour', 'Warna penuh', '全头染发'], ['Colour, wash and blow-dry', 'Warna, cuci dan blow', '染、洗、吹'], 120, ['from RM180', 'dari RM180', 'RM180 起']],
  ['perm', ['Perm', 'Perm', '烫发'], ['Soft waves to tight curls', 'Ombak lembut hingga keriting', '微卷到小卷'], 150, ['from RM220', 'dari RM220', 'RM220 起']],
  ['straight', ['Rebonding', 'Rebonding', '拉直'], ['Straight hair that stays straight', 'Rambut lurus yang tahan lama', '持久柔顺直发'], 180, ['from RM250', 'dari RM250', 'RM250 起']],
  ['treat', ['Keratin and scalp treatment', 'Rawatan keratin dan kulit kepala', '角蛋白和头皮护理'], ['For dry, frizzy or oily hair', 'Untuk rambut kering, kusut atau berminyak', '适合干燥、毛躁或油性头发'], 60, ['from RM120', 'dari RM120', 'RM120 起']],
  ['wash', ['Wash and blow-dry', 'Cuci dan blow', '洗吹造型'], ['Before a dinner or a photo', 'Sebelum makan malam atau bergambar', '聚餐或拍照前'], 40, 'RM35']
];
$('#list').innerHTML = SERVICES.map(function (s) { var p = typeof s[4] === 'string' ? [s[4], s[4], s[4]] : s[4]; return '<li data-tool="' + s[0] + '"><b' + tr(s[1]) + '></b><span class="p"' + tr(p) + '></span><span' + tr(s[2]) + '></span><span class="t"' + tr([s[3] + ' min', s[3] + ' minit', s[3] + ' 分钟']) + '></span></li>'; }).join('');
$('#svcSel').innerHTML = SERVICES.map(function (s) { return '<option value="' + esc(s[1][0]) + '"' + tr(s[1]) + '></option>'; }).join('');

// look maker: value, label, extra price
var OPTS = {
  cut: [['Length', 'Panjang', '长度'], [['pixie', ['Pixie', 'Pixie', '精灵短发']], ['bob', ['Bob', 'Bob', '波波头']], ['lob', ['Shoulder', 'Paras bahu', '齐肩']], ['long', ['Long', 'Panjang', '长发']]]],
  fringe: [['Fringe', 'Jambul', '刘海'], [['none', ['None', 'Tiada', '无刘海']], ['light', ['Light', 'Nipis', '空气刘海']], ['full', ['Full', 'Penuh', '齐刘海']]]],
  wave: [['Texture', 'Tekstur', '卷度'], [['straight', ['Straight', 'Lurus', '直发']], ['wave', ['Soft wave', 'Ombak lembut', '微卷'], 220], ['curl', ['Curly', 'Keriting', '卷发'], 220]]],
  color: [['Colour', 'Warna', '颜色'], [['black', ['Natural black', 'Hitam asli', '自然黑']], ['choco', ['Chocolate', 'Coklat', '巧克力棕'], 180], ['ash', ['Ash beige', 'Ash beige', '灰米色'], 180], ['copper', ['Copper', 'Tembaga', '铜橘色'], 180], ['rose', ['Rose', 'Ros', '玫瑰粉'], 180], ['blue', ['Midnight blue', 'Biru gelap', '午夜蓝'], 180]]]
};
var pick = { cut: 'lob', fringe: 'light', wave: 'wave', color: 'choco' };
$('#opts').innerHTML = Object.keys(OPTS).map(function (k) {
  return '<fieldset><legend' + tr(OPTS[k][0]) + '></legend><div class="opt">' + OPTS[k][1].map(function (o) { return '<label><input type="radio" name="' + k + '" value="' + o[0] + '"' + (pick[k] === o[0] ? ' checked' : '') + '><span>' + (k === 'color' ? '<em style="background:' + Paper.colors[o[0]][1] + '"></em>' : '') + '<i style="font-style:normal"' + tr(o[1]) + '></i></span></label>'; }).join('') + '</div></fieldset>';
}).join('');

var hero = Paper.hero($('#hero')), tool = Paper.tool($('#tool'), 'cut'), maker = Paper.maker($('#maker'), pick), visit = Paper.visit($('#visitC'));

function wa(t) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(t); }
function showLook() {
  var sum = 68, names = {}; Object.keys(OPTS).forEach(function (k) { var o = OPTS[k][1].find(function (x) { return x[0] === pick[k]; }); sum += o[2] || 0; names[k] = L(o[1]); });
  var parts = [names.cut, names.wave, names.color, pick.fringe === 'none' ? L(['no fringe', 'tiada jambul', '无刘海']) : lang === 'zh' ? names.fringe : lang === 'ms' ? 'jambul ' + names.fringe.toLowerCase() : names.fringe.toLowerCase() + ' fringe'];
  var t = parts.map(function (x, i) { return i && lang !== 'zh' ? x.toLowerCase() : x; }).join(lang === 'zh' ? '、' : ', ');
  $('#lookT').textContent = t; $('#lookP').textContent = L(['About RM' + sum + ' with the cut', 'Lebih kurang RM' + sum + ' termasuk potongan', '连剪发大约 RM' + sum]);
  $('#lookWa').href = wa(L(['Hi, I tried a look on your website: ' + t + '. Would it suit my hair?', 'Hi, saya cuba gaya di laman web anda: ' + t + '. Sesuai tak dengan rambut saya?', '你好，我在网站上试了一个发型：' + t + '。适合我的发质吗？']));
  $('#maker').setAttribute('aria-label', L(['Paper model with this look: ', 'Model kertas dengan gaya ini: ', '纸模特的发型：']) + t);
}
$('#lookF').addEventListener('change', function (e) { pick[e.target.name] = e.target.value; maker.set(pick, e.target.name); showLook(); });
$('#lookF').addEventListener('submit', function (e) { e.preventDefault(); });

// price list: the tray shows the tool of the row you point at, 
var rows = $$('#list li'), useRow = function (li) { rows.forEach(function (x) { x.classList.toggle('on', x === li); }); tool.set(li.dataset.tool); };
rows.forEach(function (li) { li.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') useRow(li); }); }); useRow(rows[0]);
if (innerWidth <= 820 && !Paper.still) { var ri = 0; setInterval(function () { if (!Paper.paused && tool.on) { ri = (ri + 1) % rows.length; useRow(rows[ri]); } }, 2600); }   // phone: the tools take turns

// scrolling turns the film
var film = $('.film'), steps = $$('#steps li');
if (Paper.still) { document.documentElement.classList.add('nofilm'); visit.at(3.9); }
else { var onS = function () { var r = film.getBoundingClientRect(), t = -r.top / (r.height - innerHeight) * 4; visit.at(t); var i = Math.max(0, Math.min(3, Math.floor(t))); steps.forEach(function (s, j) { s.classList.toggle('on', i === j); }); }; addEventListener('scroll', onS, { passive: true }); addEventListener('resize', onS); onS(); }

// headline: letters cut out one by one, then they wobble with the film
var letters = [], born = 0;
function headline() {
  var h = $('#h1'), t = h.getAttribute('data-' + lang), n = 0; h.setAttribute('aria-label', t);
  h.innerHTML = (lang === 'zh' ? t.match(/[^，。]+[，。]?/g) : t.split(' ')).map(function (w) { return '<span class="w" aria-hidden="true">' + Array.from(w).map(function (c) { return '<i>' + c + '</i>'; }).join('') + '</span>'; }).join(' ');
  letters = $$('i', h); born = Paper.still || Paper.paused ? -99 : 0; wobble(1);
}
function wobble(t) {
  letters.forEach(function (el, i) { var a = Math.sin(i * 12.9 + (t >> 2) * 78.2) , age = born - i * .5; el.style.transform = age < 0 && born > -50 ? 'translateY(-40px) rotate(' + (a * 30) + 'deg)' : 'rotate(' + (a * 2.4).toFixed(1) + 'deg) translateY(' + (a * 1.6).toFixed(1) + 'px)'; el.style.opacity = age < 0 && born > -50 ? 0 : 1; });
}
document.addEventListener('paper:tick', function (e) { if (born < 60 && born > -50) { born++; wobble(e.detail); } else if (hero.on && e.detail % 4 === 0) wobble(e.detail); });

var pb = $('#pause'); function pauseText() { pb.textContent = Paper.paused ? L(['Play animation', 'Main animasi', '播放动画']) : L(['Pause animation', 'Henti animasi', '暂停动画']); }
pb.onclick = function () { Paper.pause(!Paper.paused); if (born > -50) { born = 99; wobble(1); } pauseText(); }; if (Paper.still) pb.hidden = true;

// hours, days and times
var HOURS = [[['Tuesday to Friday', 'Selasa hingga Jumaat', '星期二至五'], '11:00 – 20:00'], [['Saturday and Sunday', 'Sabtu dan Ahad', '星期六、日'], '10:00 – 20:00'], [['Monday', 'Isnin', '星期一'], ['Closed', 'Tutup', '休息']]];
$('#hours').innerHTML = HOURS.map(function (h) { return '<tr><td' + tr(h[0]) + '></td><td' + (typeof h[1] === 'string' ? '>' + h[1] : tr(h[1]) + '>') + '</td></tr>'; }).join('');
var iso = function (d) { return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); }, day = $('#day'), d0 = new Date(); d0.setDate(d0.getDate() + 1); if (d0.getDay() === 1) d0.setDate(d0.getDate() + 1);
day.min = iso(new Date()); day.value = iso(d0);
function times() { var we = [0, 6].indexOf(new Date(day.value + 'T12:00').getDay()) >= 0, o = ''; for (var h = we ? 10 : 11; h < 19; h++) o += '<option>' + h + ':00</option><option>' + h + ':30</option>'; $('#time').innerHTML = o; }
function checkDay() { day.setCustomValidity(new Date(day.value + 'T12:00').getDay() === 1 ? L(['We are closed on Mondays. Please choose another day.', 'Kami tutup pada hari Isnin. Sila pilih hari lain.', '星期一休息，请选别的日子。']) : ''); }
day.onchange = function () { times(); checkDay(); if (!day.checkValidity()) day.reportValidity(); }; times();
$('#bookF').addEventListener('submit', function (e) {
  e.preventDefault(); var f = e.target, s = f.svc.selectedOptions[0].textContent, d = new Date(f.day.value + 'T12:00').toLocaleDateString({ en: 'en-MY', ms: 'ms-MY', zh: 'zh-CN' }[lang], { weekday: 'long', day: 'numeric', month: 'long' }), n = f.name.value.trim();
  window.open(wa(L(['Hi, I\'m ' + n + '. I\'d like to book: ' + s + ', ' + d + ', ' + f.time.value + '. Is that free?', 'Hi, saya ' + n + '. Saya nak tempah: ' + s + ', ' + d + ', ' + f.time.value + '. Ada kosong?', '你好，我是' + n + '。想预约：' + s + '，' + d + ' ' + f.time.value + '。有空位吗？'])), '_blank', 'noopener');
});

function setLang(l) {
  lang = l; document.documentElement.lang = l; try { localStorage.setItem('salon-lang', l); } catch (e) {}
  $$('[data-en]').forEach(function (el) { if (el.id !== 'h1') el.innerHTML = el.getAttribute('data-' + l); });
  $$('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.l === l); });
  $('#hero').setAttribute('aria-label', L(['Paper stop motion: a stylist cuts, perms and colours a woman\'s hair', 'Stop motion kertas: rambut seorang wanita digunting, dikeriting dan diwarnakan', '纸艺定格动画：为一位女士剪发、烫发、染发']));
  $('#visitC').setAttribute('aria-label', L(['Paper model at each step of the visit', 'Model kertas pada setiap langkah lawatan', '每个步骤的纸模特']));
  headline(); showLook(); pauseText(); checkDay();
}
$$('.lang button').forEach(function (b) { b.onclick = function () { setLang(b.dataset.l); }; });
$('#yr').textContent = new Date().getFullYear();
var saved = ''; try { saved = localStorage.getItem('salon-lang'); } catch (e) {}
setLang(['en', 'ms', 'zh'].indexOf(saved) >= 0 ? saved : /^zh/i.test(navigator.language) ? 'zh' : /^ms/i.test(navigator.language) ? 'ms' : 'en');
