// Главная (ТЗ гл. 7, макет home.html): видео с надписями по таймлайну (поведение версии 1), плашка коллекций,
// пять фактов, место, выбор по корпусу, паспорт, три преимущества, галерея, ход стройки, расположение, как купить + контакт.
import { t, tp, href, esc, fmt, money, mortgage, img, summary, buildingData, mapData, $, $$, NB, PHONE, PHONE_HREF, WA, REDUCED, bindForm, S, dec, meters } from '../core.js';
import { TEAM, teamCard } from './team.js';
import { locMap } from './mapsvg.js';

export const cls = 'page-home';
export const header = 'video';

// таймлайн пережатого intro.mp4 (из Version 1/trial/shared/video/timeline_veo.js)
const TL = { '01_riga': 0.0, '02_factory': 1.55, '03a_bockslaff': 3.2, '03b_academy': 4.55, '03c_neiburgs': 5.35, '03d_tower': 6.15, '03e_factory': 6.95, '04_poster': 7.65, '05a_war': 9.31, '05b_alive': 10.56, '06_new': 12.11, '07_garden': 13.76, '08_loft': 14.91, '09_river': 16.06, '10_old_name': 17.21, '11_walk': 18.46, '12_final': 21.81 };
const DUR = { '12_final': 1.1 };
const ORDER = Object.keys(TL).sort((a, b) => TL[a] - TL[b]);
function T(seg, off) { return TL[seg] + off; }
function Tend(seg, until, tight) {
  const s = until || seg, i = ORDER.indexOf(s), next = ORDER[i + 1];
  return next ? TL[next] - (tight ? 0.05 : 0.12) : TL[s] + (DUR[s] || 1);
}
// надписи: ключ словаря home.tl.<k>; layer — одновременно видна одна надпись слоя
const CAPS = [
  { seg: '01_riga', from: 0.2, k: 'y1924', cls: 'huge archive', layer: 'main' },
  { seg: '01_riga', from: 0.3, k: 'latvia', cls: 'sub archive' },
  { seg: '02_factory', from: 0.15, k: 'quadrat', cls: 'big archive', layer: 'main' },
  { seg: '02_factory', from: 0.4, k: 'first', cls: 'sub archive' },
  { seg: '03a_bockslaff', from: 0.05, k: 'bockslaff', cls: 'big archive side', layer: 'main' },
  { seg: '03a_bockslaff', from: 0.1, k: 'bockslaff_sub', cls: 'sub archive side' },
  { seg: '03b_academy', from: 0, until: '03e_factory', k: 'buildings_by', cls: 'foot up archive', tight: true },
  { seg: '03b_academy', from: 0, k: 'academy', cls: 'foot archive', layer: 'foot', tight: true },
  { seg: '03c_neiburgs', from: 0, k: 'neiburgs', cls: 'foot archive', layer: 'foot', tight: true },
  { seg: '03d_tower', from: 0, k: 'tower', cls: 'foot archive', layer: 'foot', tight: true },
  { seg: '03e_factory', from: 0, k: 'factory', cls: 'foot archive', layer: 'foot', tight: true },
  { seg: '04_poster', from: 0.2, k: 'europe', cls: 'foot up2 archive', layer: 'foot' },
  { seg: '05a_war', from: 0, k: 'war', cls: 'line archive jolt', layer: 'main' },
  { seg: '05b_alive', from: 0, k: 'pairs_n', cls: 'num archive', layer: 'main', counter: 15200000 },
  { seg: '05b_alive', from: 0.3, k: 'pairs', cls: 'sub archive' },
  { seg: '06_new', from: 0.05, k: 'y2027', cls: 'huge', layer: 'main', roll: [1924, 2027] },
  { seg: '06_new', from: 0.3, k: 'chapter', cls: 'sub' },
  { seg: '07_garden', from: 0, k: 'garden', cls: 'line', layer: 'main' },
  { seg: '08_loft', from: 0, k: 'loft', cls: 'line', layer: 'main' },
  { seg: '09_river', from: 0, k: 'river', cls: 'line', layer: 'main' },
  { seg: '10_old_name', from: 0, k: 'name', cls: 'line', layer: 'main' },
];
// на телефоне кадр 16:9 обрезается в портрет: для части сегментов сдвигаем окно кадрирования
const FOCUS = { '03a_bockslaff': '22% 50%', '07_garden': '50% 70%', '10_old_name': '50% 30%' };

function picture(base, mBase, alt, c) {
  return `<picture><source media="(max-width:767px) and (orientation:portrait)" srcset="assets/img/${mBase}-640.webp 640w, assets/img/${mBase}-1080.webp 1080w" sizes="100vw">${img(base, alt, { eager: true, cls: c, sizes: '100vw' })}</picture>`;
}

export async function render(app) {
  // телефон (ТЗ гл. 16): видео не загружается вовсе, сразу финальный кадр с заголовком и плашкой коллекций
  const STATIC = matchMedia('(max-width:767px)').matches;
  const sm = await summary();
  const T0 = sm.totals, U = sm.units, C = sm.collections;
  document.title = t('home.title');
  const coll = ['river', 'garden', 'compact', 'top'].map((c, i) => `
      <a href="${href('collections/' + c)}"><div class="kick">${t('home.collection')} 0${i + 1}</div><div class="h3">${t('coll.' + c + '.name')}</div><div class="rule">${t('coll.' + c + '.rule')}</div><div class="pr"><b>${t('c.from')} ${money(C[c].price_from)}</b><span>${tp('c.avail_n', C[c].avail)}</span></div></a>`).join('');
  const mm = fmt(mortgage(T0.min_price));
  const units = ['Z', 'I', 'H', 'F'].map(u => `<span><b>${u}</b>${U[u].avail}&nbsp;/&nbsp;${U[u].total}</span>`).join('');
  const f = T0.feat;
  app.innerHTML = `
  <section class="hero" id="hero" aria-label="${esc(t('home.hero_aria'))}">
    ${picture('final_summer', 'final_summer_m', '', 'poster')}
    ${STATIC ? '' : `<video id="intro" muted playsinline preload="auto" aria-hidden="true" tabindex="-1">
      <source src="assets/video/intro.webm" type="video/webm">
      <source src="assets/video/intro.mp4" type="video/mp4">
    </video>`}
    <div class="final" id="final">${picture('final_summer', 'final_summer_m', t('home.final_alt'), '')}</div>
    ${STATIC ? '' : `<div class="tl" id="tl" aria-hidden="true"></div>
    <div class="hello" id="hello" aria-hidden="true">${t('home.welcome')}</div>`}
    <div class="caps container"><div class="in">
      <div class="kick">${t('home.kicker')}</div>
      <h1 class="display">${t('home.h1')}</h1>
      <p class="lead">${t('home.lead', { total: T0.total })}</p>
    </div></div>
    ${STATIC ? '' : `<div class="ctl"><button id="skipBtn" class="skipv">${t('home.skip')}</button><button id="pauseBtn" aria-label="${esc(t('home.pause'))}">❚❚</button></div>`}
    <div class="cols" id="collections"><div class="container"><div class="grid">${coll}</div></div></div>
  </section>

  <section class="container">
    <div class="facts reveal">
      <div><b>${t('home.f1_b')}</b>${t('home.f1')} <a class="link" href="${href('about?s=architecture')}">${t('home.f1_l')}</a></div>
      <div><b class="num">${meters(3.2)}</b>${t('home.f2')} <a class="link" href="${href('apartments')}">${t('nav.apartments')}</a></div>
      <div><b class="num">${T0.levels2}</b>${t('home.f3', { mz: f.mz })} <a class="link" href="${href('collections/compact')}">${t('home.f3_l')}</a></div>
      <div><b class="num">${f.rv} · ${f.fw}</b>${t('home.f4')} <a class="link" href="${href('collections/river')}">${t('coll.river.name')}</a></div>
      <div><b class="num">100&nbsp;${S.lang === 'ru' ? 'м' : 'm'}</b>${t('home.f5')} <a class="link" href="${href('about?s=quarter')}">${t('home.f5_l')}</a></div>
    </div>
  </section>

  <section class="section">
    <div class="container place">
      <div class="txt reveal">
        <div class="kick">${t('home.place_k')}</div>
        <h2 class="h1">${t('home.place_h')}</h2>
        <p>${t('home.place_p1')}</p>
        <p>${t('home.place_p2', { total: T0.total, rv: f.rv, mz: f.mz, pg: f.pg, l2: T0.levels2 })}</p>
        <a class="link" href="${href('about')}">${t('home.place_l')}</a>
      </div>
      <div class="imgs">
        <div class="fig parallax">${img('drone_old_corpus', t('home.img_old'), { sizes: '(max-width:767px) 100vw, 25vw' })}<div class="cap"><div class="kick photo">2025</div>${t('home.img_old_c')}</div></div>
        <div class="fig parallax">${img('archive_factory_1930s', t('home.img_arch'), { sizes: '(max-width:767px) 100vw, 25vw' })}<div class="cap"><div class="kick photo">${t('home.y1930s')}</div>${t('home.img_arch_c')}</div></div>
        <div class="fig wide parallax">${img('river_summer_roof', t('home.img_river'), { sizes: '(max-width:767px) 100vw, 50vw' })}<div class="cap"><div class="kick photo">${t('home.photo')} · 05.2023</div>${t('home.img_river_c')}</div></div>
      </div>
    </div>
  </section>

  <section class="section" style="padding-top:0">
    <div class="container">
      <a class="choose" href="${href('buildings')}" aria-label="${esc(t('home.choose_aria'))}">
        ${img('building_day', t('home.choose_alt'), { sizes: '(max-width:1440px) 100vw, 1344px' })}
        <div class="hotwrap"><svg class="hot" id="homeHot" viewBox="0 0 3840 2160" preserveAspectRatio="xMidYMid slice" aria-hidden="true"></svg></div>
        <div class="ov"></div>
        <div class="in">
          <div><div class="kick photo">${t('home.choose_k')}</div><h2 class="h2">${t('home.choose_h')}</h2><p class="lead" style="max-width:40ch">${t('home.choose_p', { n: T0.avail })}</p></div>
          <div><div class="units">${units}</div><div style="margin-top:12px;text-align:right"><span class="btn primary">${t('c.choose_plan')}</span></div></div>
        </div>
      </a>
    </div>
  </section>

  <section class="section" style="padding-top:0" id="passport">
    <div class="container passport">
      <div class="txt reveal"><div class="kick">${t('home.pass_k')}</div><h2 class="h2" style="margin:8px 0 var(--sp-4)">${t('home.pass_h')}</h2><p class="muted">${t('home.pass_p')}</p><a class="btn ghost" href="${href('documents')}" style="margin-top:var(--sp-4)">${t('home.pass_btn')}</a></div>
      <table class="reveal"><tbody>
        <tr><th scope="row">${t('pass.address')}</th><td><b>Latgales iela 322, Rīga, LV&#8209;1063</b> · ${t('pass.address_v')}</td></tr>
        <tr><th scope="row">${t('pass.apts')}</th><td><b>${T0.total}</b> ${t('pass.apts_v', { z: U.Z.total, i: U.I.total, h: U.H.total, f: U.F.total, amin: dec(T0.area_min), amax: dec(T0.area_max), m2: S.lang === 'ru' ? 'м²' : 'm²' })}</td></tr>
        <tr><th scope="row">${t('pass.prices')}</th><td><b>${t('c.from')} ${money(T0.min_price)}</b> · ${t('pass.prices_v', { a: T0.avail, r: T0.reserved })}</td></tr>
        <tr><th scope="row">${t('pass.finish')}</th><td><b>${t('pass.finish_v')}</b></td></tr>
        <tr><th scope="row">${t('pass.ceil')}</th><td><b>${meters(3.2)}</b></td></tr>
        <tr><th scope="row">${t('pass.start')}</th><td><b>${t('pass.start_v')}</b></td></tr>
        <tr><th scope="row">${t('pass.compl')}</th><td>${t('pass.compl_v')}</td></tr>
        <tr><th scope="row">${t('pass.parking')}</th><td>${t('pass.parking_v')}</td></tr>
        <tr><th scope="row">${t('pass.energy')}</th><td>${t('pass.energy_v')}</td></tr>
      </tbody></table>
    </div>
  </section>

  <section class="section" style="padding-top:0">
    <div class="container">
      <div class="adv">
        <div class="txt reveal"><h2 class="display">${t('home.a1_h')}</h2><p>${t('home.a1_p', { fw: f.fw })}</p><div class="num">${t('home.a1_n')}</div><a class="link" href="${href('about?s=architecture')}" style="margin-top:var(--sp-4)">${t('home.f1_l')}</a></div>
        <div class="fig parallax">${img('loft_double_height', t('home.a1_alt'), { sizes: '(max-width:767px) 100vw, 50vw' })}</div>
      </div>
      <div class="adv">
        <div class="txt reveal"><h2 class="display">${t('home.a2_h')}</h2><p>${t('home.a2_p', { rv: f.rv })}</p><div class="num">${t('home.a2_n', { rv: f.rv })}</div><a class="link" href="${href('collections/river')}" style="margin-top:var(--sp-4)">${t('coll.river.name')}</a></div>
        <div class="fig parallax">${img('window_river_ice', t('home.a2_alt'), { sizes: '(max-width:767px) 100vw, 50vw' })}</div>
      </div>
      <div class="adv">
        <div class="txt reveal"><h2 class="display">${t('home.a3_h')}</h2><p>${t('home.a3_p', { pg: f.pg })}</p><div class="num">${t('home.a3_n', { pg: f.pg, lg: f.lg })}</div><a class="link" href="${href('collections/garden')}" style="margin-top:var(--sp-4)">${t('home.a3_l')}</a></div>
        <div class="fig parallax">${img('courtyard_day', t('home.a3_alt'), { sizes: '(max-width:767px) 100vw, 50vw', style: 'object-position:50% 100%' })}</div>
      </div>
    </div>
  </section>

  <section class="section" style="padding-top:0">
    <div class="container">
      <div class="kick reveal">${t('home.gal_k')}</div>
      <h2 class="h2 reveal" style="margin:8px 0 var(--sp-6)">${t('home.gal_h')}</h2>
      <div class="gallery">
        <div class="fig big parallax">${img('drone_quarter_river', t('home.g1'), { sizes: '(max-width:767px) 50vw, 50vw' })}<div class="cap"><div class="kick photo">${t('home.drone')} · 2025</div>${t('home.g1')}</div></div>
        <div class="fig big parallax">${img('loft_dining_river', t('home.g2'), { sizes: '(max-width:767px) 50vw, 50vw' })}<div class="cap"><div class="kick photo">${t('home.render')}</div>${t('home.g2')}</div></div>
        <div class="fig">${img('facade_sun', t('home.g3'), { sizes: '(max-width:767px) 50vw, 25vw' })}<div class="cap"><div class="kick photo">${t('home.photo')} · 02.2026</div>${t('home.g3')}</div></div>
        <div class="fig">${img('old_corpus_renovated', t('home.g4'), { sizes: '(max-width:767px) 50vw, 25vw', style: 'object-position:50% 20%' })}<div class="cap"><div class="kick photo">${t('home.photo')} · 11.2025</div>${t('home.g4')}</div></div>
        <div class="fig">${img('riverside_path', t('home.g5'), { sizes: '(max-width:767px) 50vw, 25vw' })}<div class="cap"><div class="kick photo">${t('home.photo')} · 02.2026</div>${t('home.g5')}</div></div>
        <div class="fig">${img('old_hall_interior', t('home.g6'), { sizes: '(max-width:767px) 50vw, 25vw' })}<div class="cap"><div class="kick photo">${t('home.photo')} · 10.2024</div>${t('home.g6')}</div></div>
      </div>
    </div>
  </section>

  <section class="section" style="padding-top:0" id="construction">
    <div class="container">
      <div class="kick reveal">${t('about.prog_k')}</div>
      <h2 class="h2 reveal" style="margin:8px 0 var(--sp-6)">${t('home.prog_h')}</h2>
      <div class="progress">
        <div class="fig parallax">${img('drone_courtyard_scaffold', t('about.p1'), { sizes: '(max-width:767px) 100vw, 33vw' })}<div class="cap"><div class="kick photo">${t('home.drone')} · 2025</div>${t('about.p1')}</div></div>
        <div class="fig parallax">${img('facade_braced', t('about.p2'), { sizes: '(max-width:767px) 100vw, 33vw' })}<div class="cap"><div class="kick photo">12.01.2026</div>${t('home.p2')}</div></div>
        <div class="fig parallax">${img('river_corpus_long', t('about.p3'), { sizes: '(max-width:767px) 100vw, 33vw' })}<div class="cap"><div class="kick photo">05.12.2025</div>${t('about.p3')}</div></div>
      </div>
      <div class="prog-foot"><span class="muted small">${t('home.prog_note')}</span><a class="link" href="${href('about?s=construction')}">${t('home.prog_l')}</a></div>
    </div>
  </section>

  <section class="section" style="padding-top:0" id="location">
    <div class="container loc">
      <div class="map reveal">${locMap()}<div class="note">${t('loc.map_note')}</div></div>
      <div class="reveal">
        <div class="kick">${t('nav.sub_location')}</div>
        <h2 class="h2" style="margin:8px 0 var(--sp-4)">${t('loc.h')}</h2>
        <p class="muted">${t('loc.honest')}</p>
        <ul id="homeLoc"></ul>
        <a class="link" href="${href('location')}" style="margin-top:var(--sp-5)">${t('home.loc_l')}</a>
      </div>
    </div>
  </section>

  <section class="section" style="background:var(--bg-panel)" id="contact">
    <div class="container">
      <div class="kick reveal">${t('home.buy_k')}</div>
      <h2 class="h2 reveal" style="margin:8px 0 0">${t('home.buy_h', { mm })}</h2>
      <div class="buy reveal">
        <div><div class="kick">${t('home.step', { n: 1 })}</div><b>${t('home.s1_h')}</b>${t('home.s1')}</div>
        <div><div class="kick">${t('home.step', { n: 2 })}</div><b>${t('home.s2_h')}</b>${t('home.s2')}</div>
        <div><div class="kick">${t('home.step', { n: 3 })}</div><b>${t('home.s3_h')}</b>${t('home.s3', { mm, price: fmt(T0.min_price) })}</div>
      </div>
      <div class="home-contact">
        <div class="reveal">
          <div class="kick">${t('nav.contacts')}</div>
          <h2 class="h2" style="margin:8px 0 var(--sp-3);font-size:2rem">${t('home.team_h')}</h2>
          <p class="muted">${t('home.team_p')}</p>
          <div class="team">${TEAM.map(m => `<div class="m">${img(m.img, m.name, { sizes: '(max-width:767px) 33vw, 200px' })}<b>${m.name}</b><small>${m.langs.join(' · ')}</small></div>`).join('')}</div>
        </div>
        <form class="form reveal" id="homeForm">
          <h3 class="kick" style="margin:0 0 var(--sp-4)">${t('c.book')}</h3>
          <div class="row"><label class="field"><span>${t('form.name')} *</span><input name="name" required autocomplete="name" placeholder="${esc(t('form.name_ph'))}"></label><label class="field"><span>${t('form.phone')} *</span><input name="phone" required type="tel" autocomplete="tel" placeholder="+371"></label></div>
          <label class="field"><span>${t('form.msg')}</span><textarea name="message" placeholder="${esc(t('form.msg_ph'))}"></textarea></label>
          <label class="check" style="margin-bottom:var(--sp-5)"><input type="checkbox" name="consent" required> <span>${t('form.consent')}</span></label>
          <div class="btns"><button class="btn primary" type="submit">${t('form.send')}</button><a class="btn wa" href="${WA}" target="_blank" rel="noopener">WhatsApp</a><a class="btn ghost" href="${PHONE_HREF}">${PHONE.replace(/ /g, NB)}</a></div>
          <div class="ok" role="status"><b style="font-weight:500">${t('form.ok_h')}</b> ${t('form.ok')}</div>
        </form>
      </div>
    </div>
  </section>`;

  bindForm($('#homeForm', app), { form: 'home' });
  fillHot();
  fillLoc();
  if (STATIC) { $('#hero', app).classList.add('paused', 'static'); return {}; }
  return heroVideo(app);
}

// контуры корпусов на рендере: выпуклая оболочка полигонов этажей
async function fillHot() {
  try {
    const b = await buildingData();
    const by = {};
    b.views.day.forEach(h => { (by[h.u] = by[h.u] || []).push(...h.pts.split(' ').map(p => p.split(',').map(Number))); });
    $('#homeHot').innerHTML = Object.values(by).map(pts => `<polygon points="${hull(pts).map(p => p.join(',')).join(' ')}"/>`).join('');
  } catch (e) { /* без контуров */ }
}
function hull(P) {
  P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const p of P) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of P.reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
async function fillLoc() {
  try {
    const m = await mapData();
    const L = S.lang, d = c => m.points.filter(p => p.cat === c).sort((a, b) => a.d - b.d);
    const n10 = v => fmt(Math.round(v / 10) * 10), u = NB + (L === 'ru' ? 'м' : 'm');
    const dist = v => v >= 1000 ? dec((v / 1000).toFixed(1)) + NB + (L === 'ru' ? 'км' : 'km') : n10(v) + u;
    const prom = d('park').find(p => /promen/i.test(p.t.en)), beach = d('park').find(p => /beach/i.test(p.t.en));
    const rows = [
      [t('loc.r_river'), dist(prom.d) + ' · ' + dist(beach.d)],
      [t('loc.r_tram'), dist(d('tram')[0].d)],
      [t('loc.r_shops'), n10(d('store')[0].d) + '–' + n10(d('store')[1].d) + u],
      [t('loc.r_kinder'), t('c.from') + ' ' + dist(d('kindergarten')[0].d)],
      [t('loc.r_school'), t('c.from') + ' ' + dist(d('school')[0].d)],
      [t('loc.r_centre'), t('loc.r_centre_v')],
    ];
    $('#homeLoc').innerHTML = rows.map(r => `<li><span>${r[0]}</span><b>${r[1]}</b></li>`).join('');
  } catch (e) { /* список не обязателен */ }
}

// ---------- видео: надписи по таймлайну, клик или клавиша → финальный кадр, после конца «Welcome home» ----------
function heroVideo(app) {
  const hero = $('#hero', app), v = $('#intro', app), tl = $('#tl', app), hello = $('#hello', app);
  const pauseBtn = $('#pauseBtn', app), skipBtn = $('#skipBtn', app);
  const mobile = matchMedia('(max-width:767px)');
  const caps = CAPS.map(c => {
    const el = document.createElement('div'); el.className = 'cap ' + c.cls; el.textContent = t('home.tl.' + c.k);
    tl.appendChild(el);
    return Object.assign({}, c, { el, a: T(c.seg, c.from), b: Tend(c.seg, c.until, c.tight), on: false });
  });
  let ended = false, raf = 0, alive = true;
  const saveData = navigator.connection && navigator.connection.saveData;

  function tick() {
    if (!alive || ended) return;
    const tm = v.currentTime; let any = false;
    for (const c of caps) {
      const on = tm >= c.a && tm < c.b;
      if (on !== c.on) {
        c.on = on; c.el.classList.toggle('on', on);
        if (on && c.layer) caps.forEach(o => { if (o !== c && o.layer === c.layer && o.on) { o.on = false; o.el.classList.remove('on'); } });
      }
      if (on) {
        any = true;
        if (c.counter) { const k = Math.min(1, (tm - c.a) / 0.5); c.el.textContent = fmt(c.counter * (1 - Math.pow(1 - k, 3))); }
        if (c.roll) { const k = Math.min(1, (tm - c.a) / 0.45); c.el.textContent = String(Math.round(c.roll[0] + (c.roll[1] - c.roll[0]) * (1 - Math.pow(1 - k, 2)))); }
      }
    }
    tl.classList.toggle('lit', any);
    tl.classList.toggle('lit-side', caps.some(c => c.on && c.cls.includes('side')));
    tl.classList.toggle('lit-foot', any && caps.every(c => !c.on || c.cls.includes('foot')));
    if (mobile.matches) {
      let seg = null; for (const s of ORDER) if (tm >= TL[s]) seg = s;
      const fpos = (seg && FOCUS[seg]) || '50% 50%'; if (v.style.objectPosition !== fpos) v.style.objectPosition = fpos;
    }
    raf = requestAnimationFrame(tick);
  }
  function finish(reason) {
    if (ended) return;
    ended = true; cancelAnimationFrame(raf); console.log('[video] finish', reason);
    try { v.pause(); } catch (e) { /* */ }
    caps.forEach(c => c.el.classList.remove('on')); tl.classList.remove('lit', 'lit-side', 'lit-foot');
    hero.classList.remove('playing'); hero.classList.add('paused');
    pauseBtn.textContent = '↻'; pauseBtn.setAttribute('aria-label', t('home.replay'));
    skipBtn.hidden = true;
    if (reason === 'natural' && !REDUCED) {
      hello.classList.add('on'); hero.classList.add('hello-on');
      setTimeout(() => { hello.classList.remove('on'); hero.classList.remove('hello-on'); }, 1400);
    }
  }
  function play() {
    ended = false; hero.classList.remove('paused'); hero.classList.add('playing'); skipBtn.hidden = false;
    pauseBtn.textContent = '❚❚'; pauseBtn.setAttribute('aria-label', t('home.pause'));
    try { v.currentTime = 0; } catch (e) { /* */ }
    const pr = v.play(); if (pr && pr.catch) pr.catch(e => { console.warn('[video] play', e && e.name); finish('skip'); });
    cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
  }
  v.addEventListener('ended', () => finish('natural'));
  v.addEventListener('error', () => finish('error'), true);
  hero.addEventListener('click', e => {
    if (e.target.closest('.ctl, .cols, a')) return;
    if (!ended) finish('skip');
  });
  skipBtn.addEventListener('click', () => finish('skip'));
  pauseBtn.addEventListener('click', () => { if (ended) play(); else finish('skip'); });
  // клавиша (кроме Tab и сочетаний) на первом экране: стоп и финальный кадр
  function key(e) {
    if (ended || e.metaKey || e.ctrlKey || e.altKey || e.key === 'Tab' || e.key === 'Shift') return;
    if (window.scrollY > hero.offsetHeight) return;
    const tag = (document.activeElement && document.activeElement.tagName) || '';
    if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
    finish('skip');
  }
  document.addEventListener('keydown', key);
  // видео за пределами экрана не крутим
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting && !ended) finish('scroll'); }), { threshold: 0.15 }) : null;
  if (io) io.observe(hero);

  if (REDUCED || saveData || location.hash.includes('shot')) finish('skip');
  else play();

  return { destroy() { alive = false; cancelAnimationFrame(raf); document.removeEventListener('keydown', key); if (io) io.disconnect(); try { v.pause(); v.removeAttribute('src'); } catch (e) { /* */ } } };
}
