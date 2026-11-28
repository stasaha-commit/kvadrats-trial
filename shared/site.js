/* Kvadrāts, пробная главная: видео на весь экран, надписи рисует браузер, клик или клавиша = стоп и финальный кадр. */
(function () {
  var stage = document.getElementById('stage');
  var video = document.getElementById('intro');
  var finalImg = document.getElementById('final');
  var caps = document.getElementById('captions');
  var bar = document.querySelector('#bottom .bar');
  var collections = document.getElementById('collections');
  var hello = document.getElementById('hello');
  var note = document.getElementById('note');
  var pausedBox = document.getElementById('paused');
  var mobile = document.body.classList.contains('mobile');
  var q = new URLSearchParams(location.search);

  // Финальный кадр: лето основной, зима вторым вариантом (?final=winter)
  if (q.get('final') === 'winter') finalImg.src = finalImg.getAttribute('data-winter');

  // Тайминг сегментов из timeline_*.js (пишет build_intro.py)
  var TLX = window.INTRO_TIMELINE || {};
  var TL = TLX.segments || {}, DUR = TLX.durations || {}, XFS = TLX.xfades || {}, XF = TLX.xfade || 0.25;
  var ORDER = Object.keys(TL).sort(function (a, b) { return TL[a] - TL[b]; });
  function T(seg, off) { return (TL[seg] !== undefined ? TL[seg] : 0) + off; }
  // конец показа: не позже, чем сегмент until (или сам сегмент) начнёт растворяться в следующий
  function Tend(seg, off, until, tight) {
    var s = until || seg, i = ORDER.indexOf(s), next = i >= 0 ? ORDER[i + 1] : null;
    // запас до следующего сегмента: обычно 0,2 с, для подписей карточек (tight) 0,05 с
    var lim = next ? TL[next] - (tight ? 0.05 : 0.12) : (TL[s] !== undefined ? TL[s] + (DUR[s] || 0) : 1e9);
    return Math.min(T(seg, off), lim);
  }

  // Надписи: seg = сегмент, from/to = смещение от его начала (to ограничивается концом сегмента until).
  // layer: одновременно видна только одна надпись слоя 'main' (новая гасит предыдущую).
  var CAPTIONS = [
    { seg: '01_riga', from: 0.2, to: 9, cls: 'huge archive', text: '1924', layer: 'main', effect: 'grain' },
    { seg: '01_riga', from: 0.3, to: 9, cls: 'sub archive', text: 'Latvia. A young republic.' },
    { seg: '02_factory', from: 0.15, to: 9, cls: 'big archive', text: 'Quadrat', layer: 'main' },
    { seg: '02_factory', from: 0.4, to: 9, cls: 'sub archive', text: 'The first new factory of free Riga' },
    { seg: '03a_bockslaff', from: 0.05, to: 9, cls: 'big archive side', text: 'Wilhelm\nBockslaff', layer: 'main' },
    { seg: '03a_bockslaff', from: 0.1, to: 9, cls: 'sub archive side', text: "Riga's great architect · 1858–1945" },
    { seg: '03b_academy', from: 0.0, to: 9, until: '03e_factory', cls: 'foot up archive', text: 'Buildings by Wilhelm Bockslaff', tight: true },
    { seg: '03b_academy', from: 0.0, to: 9, cls: 'foot archive', text: 'Academy of Arts · 1905', layer: 'foot', tight: true },
    { seg: '03c_neiburgs', from: 0.0, to: 9, cls: 'foot archive', text: 'Neiburgs House · 1903', layer: 'foot', tight: true },
    { seg: '03d_tower', from: 0.0, to: 9, cls: 'foot archive', text: 'Āgenskalns Water Tower · 1910', layer: 'foot', tight: true },
    { seg: '03e_factory', from: 0.0, to: 9, cls: 'foot archive', text: 'Quadrat Factory · 1925', layer: 'foot', tight: true },
    { seg: '04_poster', from: 0.2, to: 9, cls: 'foot up2 archive', text: 'Made in Riga. Worn across Europe.', layer: 'foot' },
    { seg: '05a_war', from: 0.0, to: 9, cls: 'line archive jolt', text: '1944. Scarred by war.', layer: 'main' },
    { seg: '05b_alive', from: 0.0, to: 9, cls: 'num archive counter', text: '15 200 000', counter: 15200000, layer: 'main' },
    { seg: '05b_alive', from: 0.3, to: 9, cls: 'sub archive', text: 'Pairs of shoes a year. Rebuilt. Alive again.' },
    { seg: '06_new', from: 0.05, to: 9, cls: 'huge', text: '2027', layer: 'main', roll: [1924, 2027] },
    { seg: '06_new', from: 0.3, to: 9, cls: 'sub', text: 'A new chapter begins' },
    { seg: '07_garden', from: 0.0, to: 9, cls: 'line', text: 'Your own garden', layer: 'main' },
    { seg: '08_loft', from: 0.0, to: 9, cls: 'line', text: '3.2 m ceilings.\nTwo levels.', layer: 'main' },
    { seg: '09_river', from: 0.0, to: 9, cls: 'line', text: 'The Daugava.\n100 meters away.', layer: 'main' },
    { seg: '10_old_name', from: 0.0, to: 9, cls: 'line', text: 'A century-old name', layer: 'main' }
  ];
  CAPTIONS.forEach(function (c) {
    var f = T(c.seg, c.from); c.to = Tend(c.seg, c.to, c.until, c.tight); c.from = f;
    var el = document.createElement('div');
    el.className = 'cap ' + c.cls;
    el.textContent = c.text;
    caps.appendChild(el);
    c.el = el;
  });

  var ended = false;
  function fmt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function tick() {
    if (ended) return;
    var t = video.currentTime;
    var anyOn = false;
    CAPTIONS.forEach(function (c) {
      var on = t >= c.from && t < c.to;
      if (on !== c.on) {
        c.on = on; c.el.classList.toggle('on', on);
        if (on && c.layer) {
          CAPTIONS.forEach(function (o) { if (o !== c && o.layer === c.layer && o.on) { o.on = false; o.el.classList.remove('on'); } });
        }
      }
      if (on) anyOn = true;
      if (on && c.counter) {
        var k = Math.min(1, (t - c.from) / 0.5);
        c.el.textContent = fmt(c.counter * (1 - Math.pow(1 - k, 3)));
      }
      if (on && c.roll) {
        var kr = Math.min(1, (t - c.from) / 0.45);
        c.el.textContent = String(Math.round(c.roll[0] + (c.roll[1] - c.roll[0]) * (1 - Math.pow(1 - kr, 2))));
      }
    });
    caps.classList.toggle('lit', anyOn);
    if (mobile) applyFocus(t);
    var side = CAPTIONS.some(function (c) { return c.on && c.cls.indexOf('side') >= 0; });
    var footOnly = anyOn && CAPTIONS.every(function (c) { return !c.on || c.cls.indexOf('foot') >= 0; });
    caps.classList.toggle('lit-side', side);
    caps.classList.toggle('lit-foot', footOnly);
    if (video.duration) bar.style.width = (100 * t / video.duration) + '%';
    requestAnimationFrame(tick);
  }

  // Мобильная версия: видео 16:9 кадрируется в портрет, для части сегментов сдвигаем окно кадрирования
  var FOCUS = { '03a_bockslaff': '22% 50%', '07_garden': '50% 70%', '10_old_name': '50% 30%' };
  var curFocus = '';
  function applyFocus(t) {
    var seg = null;
    for (var i = 0; i < ORDER.length; i++) { if (t >= TL[ORDER[i]]) seg = ORDER[i]; }
    var f = (seg && FOCUS[seg]) || '50% 50%';
    if (f !== curFocus) { curFocus = f; video.style.objectPosition = f; }
  }

  // Управление: одиночный клик/тап = пауза и продолжение, двойной = сразу к финалу
  var tapTimer = null, lastTap = 0;
  function togglePause() {
    if (ended) return;
    if (video.paused) { video.play(); pausedBox.classList.remove('on'); }
    else { video.pause(); pausedBox.classList.add('on'); }
  }
  function onTap() {
    if (ended) return;
    var now = Date.now();
    if (now - lastTap < 320) { clearTimeout(tapTimer); lastTap = 0; finish('skip'); return; }
    lastTap = now;
    tapTimer = setTimeout(function () { togglePause(); }, 320);
  }

  function finish(reason) {
    if (ended) return;
    ended = true;
    try { video.pause(); } catch (e) {}
    caps.style.display = 'none';
    pausedBox.classList.remove('on');
    stage.classList.add('ended');
    if (reason === 'natural') {
      hello.classList.add('on');
      setTimeout(function () { hello.classList.remove('on'); }, 1100);
    }
    setTimeout(function () { collections.classList.add('on'); }, reason === 'natural' ? 1100 : 200);
  }

  video.addEventListener('ended', function () { finish('natural'); });
  video.addEventListener('error', function () {
    note.textContent = 'Видео ещё не сгенерировано: показан финальный кадр. Файл ожидается: ' + video.getAttribute('data-src');
    note.classList.add('on');
    finish('skip');
  });
  document.addEventListener('keydown', function (e) {
    if (ended || e.metaKey || e.ctrlKey || e.key === 'F5' || e.key === 'F12') return;
    if (e.key === ' ' || e.key === 'k') { e.preventDefault(); togglePause(); } else finish('skip');
  });
  stage.addEventListener('click', onTap);
  document.querySelector('#bottom .skip').addEventListener('click', function () { finish('skip'); });

  video.src = video.getAttribute('data-src');
  var p = video.play();
  if (p && p.catch) p.catch(function () { /* автозапуск без звука разрешён, иначе клик запустит */ });
  requestAnimationFrame(tick);
})();
