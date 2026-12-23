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

// what she plays: [photo, ticks, zoom, x, y]
var TOOL = {
  cut: [['snip-r', 4], ['half', 5], ['snip-l', 5], ['bob', 6]], men: [['snip-l', 5, 2.1, .2, .57], ['snip-r', 5, 2.1, .85, .5]], kids: [['snip-r', 5, 2.4, .85, .5], ['half', 5, 2.1, .85, .55]],
  color: [['bob', 4], ['colour', 7], ['milktea', 6], ['wink', 4]], perm: [['wave-roll', 7], ['wave-dry', 6], ['wave', 8]],
  straight: [['talk', 6], ['long', 6], ['blink', 2], ['long', 5]], treat: [['long', 7, 1.9, .34, .8], ['hime', 7, 1.9, .66, .8]], wash: [['wash', 7], ['dryer', 7], ['bob', 5]]
};
var FILM = [['long', 6], ['blink', 1], ['long', 3], ['talk', 6], ['long', 2], ['snip-r', 5], ['half', 6], ['snip-l', 6], ['bob', 7], ['rollers', 5], ['rollers2', 4], ['rollers', 3], ['dryer', 7], ['bob', 2], ['colour', 7], ['milktea', 6], ['wink', 4], ['milktea', 3],
  ['pixie', 4], ['layer', 4], ['copper', 4], ['wave', 4], ['hime', 5]];
var VISIT = [['long', 5], ['talk', 9], ['long', 4], ['talk', 6], ['wash', 24], ['long', 2], ['snip-r', 7], ['half', 7], ['snip-l', 8], ['dryer', 14], ['bob', 10]];   // 24 ticks a step

// looks: photo, name, how, price, film that leads to it (only photos whose hair length and colour fit that look)
var LOOKS = [
  ['long', ['Long and straight', 'Panjang lurus', '黑长直'], ['Trim, light fringe and a gloss treatment', 'Trim, jambul nipis dan rawatan kilat', '修剪、空气刘海、光泽护理'], 188, [['talk', 5], ['long', 2], ['blink', 2]]],
  ['hime', ['Hime cut', 'Potongan hime', '公主切'], ['Full fringe, cheek-length sides, blue-black', 'Jambul penuh, sisi paras pipi, biru kehitaman', '齐刘海、脸侧短发、蓝黑色'], 248, [['long', 4], ['snip-r', 4], ['snip-r2', 5]]],
  ['bob', ['Clean bob', 'Bob kemas', '利落波波头'], ['One-length cut and blow-dry', 'Potongan sama paras dan blow', '齐长剪发加吹整'], 68, [['snip-r', 4], ['half', 4], ['snip-l', 4]]],
  ['pixie', ['Soft pixie', 'Pixie lembut', '柔软短发'], ['Short cut in dark chocolate', 'Potongan pendek, coklat gelap', '短发配深巧克力色'], 248, [['snip-r', 3], ['half', 3], ['snip-l', 4], ['bob', 3], ['pixie-snip', 6]]],
  ['milktea', ['Milk tea bob', 'Bob milk tea', '奶茶色波波头'], ['C-curl bob, bleach and ash beige colour', 'Bob C-curl, bleach dan warna ash beige', 'C 卷波波头，漂发加灰米色'], 398, [['bob', 3], ['colour', 6], ['milktea-dry', 6], ['milktea', 3], ['wink', 4]]],
  ['layer', ['Layered flick', 'Layer melentik', '外翘层次'], ['Shoulder-length layers, warm chocolate', 'Layer paras bahu, coklat hangat', '齐肩层次，暖巧克力色'], 248, [['long', 3], ['snip-r', 5], ['layer-dry', 6]]],
  ['wave', ['Big S-waves', 'Ombak S besar', '大波浪'], ['Long digital perm in rose brown', 'Digital perm panjang, coklat ros', '长发热烫，玫瑰棕'], 458, [['long', 3], ['wave-roll', 6], ['wave-dry', 6]]],
  ['copper', ['Hippie perm', 'Hippie perm', '嬉皮卷'], ['Small curls in bright copper', 'Keriting halus, warna tembaga terang', '小卷配亮铜橘色'], 458, [['long', 4], ['copper-dye', 7]]]
];
var cur = LOOKS[4];
$('#looks').innerHTML = LOOKS.map(function (l) { return '<button type="button" data-k="' + l[0] + '"><span class="th"><img src="photos/' + l[0] + '.webp" alt="" loading="lazy" width="960" height="1116" data-mz-nowm></span><i' + tr(l[1]) + '></i></button>'; }).join('');

// fetch the look photos shortly before they are needed, so the first tap plays every step
if (!Film.still) new IntersectionObserver(function (e, o) { if (!e[0].isIntersecting) return; o.disconnect(); LOOKS.forEach(function (l) { l[4].forEach(function (s) { new Image().src = 'photos/' + s[0] + '.webp'; }); }); }, { rootMargin: '600px' }).observe($('#maker'));

var hero = Film.play($('#hero'), Film.still ? [['milktea', 1]] : FILM), tool = Film.play($('#tool'), TOOL.cut), maker = Film.play($('#maker'), [['milktea', 14], ['wink', 3]]), visit = Film.play($('#visitC'), VISIT);

function wa(t) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(t); }
function showLook() {
  var t = L(cur[1]); $('#lookT').textContent = t; $('#lookD').textContent = L(cur[2]); $('#lookP').textContent = L(['About RM' + cur[3], 'Lebih kurang RM' + cur[3], '大约 RM' + cur[3]]);
  $$('#looks button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.k === cur[0]); });
  $('#lookWa').href = wa(L(['Hi, I like the "' + t + '" look on your website. Would it suit my hair?', 'Hi, saya suka gaya "' + t + '" di laman web anda. Sesuai tak dengan rambut saya?', '你好，我喜欢网站上的“' + t + '”发型。适合我的发质吗？']));
  $('#maker').setAttribute('aria-label', L(['The model with this look: ', 'Model dengan gaya ini: ', '模特的发型：']) + t);
}
$$('#looks button').forEach(function (b) { b.onclick = function () { cur = LOOKS.find(function (l) { return l[0] === b.dataset.k; }); maker.once(cur[4].concat([[cur[0], 1]])); showLook(); }; });

// price list: the tray shows the tool of the row you point at, 
var rows = $$('#list li'), useRow = function (li) { if (li.classList.contains('on')) return; rows.forEach(function (x) { x.classList.toggle('on', x === li); }); tool.play(TOOL[li.dataset.tool]); };
rows.forEach(function (li) { li.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') useRow(li); }); }); useRow(rows[0]);
if (innerWidth <= 820 && !Film.still) { var ri = 0; setInterval(function () { if (!Film.paused && tool.on) { ri = (ri + 1) % rows.length; useRow(rows[ri]); } }, 2600); }   // phone: the tools take turns

// scrolling turns the film
var film = $('.film'), steps = $$('#steps li');
if (Film.still) { document.documentElement.classList.add('nofilm'); visit.at(1); }
else { var onS = function () { var r = film.getBoundingClientRect(), t = -r.top / (r.height - innerHeight) * 4; visit.at(t / 4); var i = Math.max(0, Math.min(3, Math.floor(t))); steps.forEach(function (s, j) { s.classList.toggle('on', i === j); }); }; addEventListener('scroll', onS, { passive: true }); addEventListener('resize', onS); onS(); }

var pb = $('#pause'); function pauseText() { pb.textContent = Film.paused ? L(['Play animation', 'Main animasi', '播放动画']) : L(['Pause animation', 'Henti animasi', '暂停动画']); }
pb.onclick = function () { Film.pause(!Film.paused); pauseText(); }; if (Film.still) pb.hidden = true;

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
  $$('[data-en]').forEach(function (el) { el.innerHTML = el.getAttribute('data-' + l); });
  $$('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.l === l); });
  $('#hero').setAttribute('aria-label', L(['Stop motion: a young woman has her long black hair cut, curled and coloured, then shows more looks', 'Stop motion: rambut panjang seorang wanita muda digunting, dikeriting dan diwarnakan, kemudian ditunjukkan gaya lain', '定格动画：一位女生的黑长发被剪短、卷烫、染色，再展示更多发型']));
  $('#visitC').setAttribute('aria-label', L(['The model at each step of the visit', 'Model pada setiap langkah lawatan', '模特展示每个步骤']));
  $('#telWa').href = wa(L(['Hi, I have a question about K55° Salon.', 'Hi, saya ada soalan tentang K55° Salon.', '你好，我想咨询 K55° Salon。']));
  showLook(); pauseText(); checkDay();
}
$$('.lang button').forEach(function (b) { b.onclick = function () { setLang(b.dataset.l); }; });
$('#yr').textContent = new Date().getFullYear();
var saved = ''; try { saved = localStorage.getItem('salon-lang'); } catch (e) {}
setLang(['en', 'ms', 'zh'].indexOf(saved) >= 0 ? saved : /^zh/i.test(navigator.language) ? 'zh' : /^ms/i.test(navigator.language) ? 'ms' : 'en');
