// Выбор корпуса и этажа (макет buildings.html): рендер день/ночь с полигонами этажей, панель справа
// (на ≤ 1100 px нижний лист), карточки корпусов; на телефоне список «корпус → этажи» кнопками.
import { t, tp, href, esc, fmt, money, dec, m2, apts, summary, buildingData, floorsData, svgUrl, idle, $, $$, NB, img, floorPath, S } from '../core.js';

export const cls = 'page-bld';
const UNITS = ['Z', 'I', 'H', 'F'];

export async function render(app, r) {
  const [A, SM, B] = await Promise.all([apts(), summary(), buildingData()]);
  const U = SM.units, T0 = SM.totals;
  document.title = t('bld.title') + ' · Kvadrāts';
  const stats = list => {
    const av = list.filter(x => x.s === 'A'), pr = av.map(x => x.p).filter(Boolean);
    return { n: list.length, av: av.length, amin: Math.min(...list.map(x => x.a)), amax: Math.max(...list.map(x => x.a)), pmin: pr.length ? Math.min(...pr) : null, rooms: [...new Set(list.map(x => x.r))].sort(), river: list.filter(x => x.ft.includes('rv')).length };
  };
  const ofUnit = u => A.items.filter(x => x.u === u);
  const pins = UNITS.map(u => `<div class="pin" style="left:${B.pins[u][0]}%;top:${B.pins[u][1]}%"><b>${u}</b><small>${U[u].avail}&nbsp;/&nbsp;${U[u].total}</small></div>`).join('');

  app.innerHTML = `
  <div class="container wide">
    <div class="bld-head">
      <div><div class="kick mk">${t('bld.kick')}</div><h1 class="h1">${t('bld.h1')}</h1></div>
      <p class="muted bld-lead">${t('bld.lead')}</p>
    </div>
    <div class="bld-grid">
      <div>
        <div class="render sq sq--off" id="render">
          ${img('building_day', t('bld.alt_day'), { eager: true, sizes: '(max-width:1100px) 100vw, 75vw' })}
          ${img('building_night', t('bld.alt_night'), { cls: 'night', sizes: '(max-width:1100px) 100vw, 75vw' })}
          <span class="render-tag">${t('home.render')}</span>
          <svg class="hot" id="hot" viewBox="${B.viewBox}" preserveAspectRatio="none" role="group" aria-label="${esc(t('bld.hot_aria'))}"></svg>
          ${pins}
          <div class="river">${t('bld.river')}</div>
          <div class="street">${t('bld.street')}</div>
          <div class="ctl" role="group" aria-label="${esc(t('bld.daynight'))}"><button class="on" data-mode="day" aria-pressed="true">${t('bld.day')}</button><button data-mode="night" aria-pressed="false">${t('bld.night')}</button></div>
        </div>
        <div class="render-note"><span class="hint-d">${t('bld.hint')}</span><span>${t('bld.note')}</span></div>
        <div class="mfloors" id="mfloors"></div>
      </div>
      <aside class="bpanel" id="bpanel" aria-live="polite">
        <button class="closep" id="bclose" aria-label="${esc(t('c.close'))}">×</button>
        <div class="kick" id="bKick">${t('bld.quarter_kick')}</div>
        <div class="big" id="bBig">${t('bld.quarter_big', { n: T0.total, a: T0.avail })}</div>
        <div class="sub" id="bSub"><span class="hint-d">${t('bld.hover')} </span>${t('bld.prices_from_list')}</div>
        <dl><div><dt>${t('c.area')}</dt><dd id="bArea">${dec(T0.area_min)}–${dec(T0.area_max)}${NB}${m2()}</dd></div><div><dt>${t('c.price_from')}</dt><dd id="bPrice">${money(T0.min_price)}</dd></div><div><dt>${t('c.rooms')}</dt><dd id="bRooms">1 · 2 · 3 · 4</dd></div><div><dt>${t('ft.rv')}</dt><dd id="bRiver">${tp('c.lofts_n', T0.feat.rv)}</dd></div></dl>
        <div class="floors" id="bFloors"></div>
        <div class="acts"><a class="btn primary" id="bOpen" href="${href('apartments')}">${t('bld.all_apts')}</a><a class="btn ghost" href="${href('apartments')}">${t('bld.catalog')}</a></div>
      </aside>
    </div>
    <div class="kick" style="margin-top:var(--sp-8)">${t('bld.or')}</div>
    <h2 class="h2" style="margin:8px 0 0">${t('bld.four')}</h2>
    <div class="ucards" id="ucards"></div>
  </div>`;

  const hot = $('#hot', app), panel = $('#bpanel', app);
  // полигоны этажей (вид с реки)
  const groups = {};
  hot.innerHTML = UNITS.map(u => `<g data-u="${u}">` + B.views.day.filter(h => h.u === u).map(h => {
    const s = U[u].per_floor[h.f];
    return `<polygon points="${h.pts}" tabindex="0" role="link" data-u="${u}" data-f="${h.f}" class="${s.avail ? '' : 'none'}" aria-label="${esc(t('bld.poly_aria', { u, f: h.f, a: s.avail, n: s.total }))}"/>`;
  }).join('') + '</g>').join('');
  function show(u, f) {
    const list = f ? A.items.filter(x => x.u === u && x.f === f) : ofUnit(u), s = stats(list);
    $('#bKick', app).textContent = f ? t('bld.kick_floor', { u, f, of: U[u].floors }) : t('bld.kick_unit', { u, n: U[u].floors });
    $('#bBig', app).textContent = t('bld.big', { n: tp('c.lofts_n', s.n), a: tp('c.avail_n', s.av) });
    $('#bSub', app).textContent = t('bld.name.' + u);
    $('#bArea', app).textContent = dec(s.amin) + '–' + dec(s.amax) + NB + m2();
    $('#bPrice', app).textContent = s.pmin ? money(s.pmin) : t('c.on_request');
    $('#bRooms', app).textContent = s.rooms.join(' · ');
    $('#bRiver', app).textContent = tp('c.lofts_n', s.river);
    let fh = '';
    for (let i = 1; i <= U[u].floors; i++) {
      const fs = U[u].per_floor[i];
      fh += `<a href="${href(floorPath(u, i))}" class="${i === f ? 'on' : ''}"><b>${i}</b><div><i style="width:${Math.round(100 * fs.avail / fs.total)}%"></i></div><span>${fs.avail}&nbsp;/&nbsp;${fs.total}${fs.price_from ? ' · ' + t('c.from') + ' ' + money(fs.price_from) : ''}</span></a>`;
    }
    $('#bFloors', app).innerHTML = fh;
    const o = $('#bOpen', app);
    o.textContent = f ? t('bld.open_floor', { f }) : t('bld.open_unit', { u });
    o.href = href(floorPath(u, f || firstFree(u)));
    panel.classList.add('show');
    $$('g', hot).forEach(g => g.classList.toggle('unit-on', g.dataset.u === u));
    $$('polygon', hot).forEach(p => p.classList.toggle('on', p.dataset.u === u && +p.dataset.f === f));
    // план этажа подгружаем заранее: переход «корпус → этаж» без ожидания
    idle(() => floorsData().then(FL => { const F = FL[u + (f || firstFree(u))]; if (F) svgUrl(F.levels['1'].svg).catch(() => {}); }));
  }
  const firstFree = u => { for (let i = U[u].floors; i >= 1; i--) if (U[u].per_floor[i].avail) return i; return 1; };
  hot.addEventListener('mouseover', e => { const p = e.target.closest('polygon'); if (p) show(p.dataset.u, +p.dataset.f); });
  hot.addEventListener('focusin', e => { const p = e.target.closest('polygon'); if (p) show(p.dataset.u, +p.dataset.f); });
  hot.addEventListener('click', e => { const p = e.target.closest('polygon'); if (p) location.hash = href(floorPath(p.dataset.u, +p.dataset.f)).slice(1); });
  hot.addEventListener('keydown', e => { const p = e.target.closest('polygon'); if (p && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); p.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
  $('#bclose', app).addEventListener('click', () => panel.classList.remove('show'));
  $$('.render .ctl button', app).forEach(b => b.addEventListener('click', () => {
    $$('.render .ctl button', app).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
    $('#render', app).classList.toggle('is-night', b.dataset.mode === 'night');
  }));
  // карточки корпусов
  $('#ucards', app).innerHTML = UNITS.map(u => {
    const s = stats(ofUnit(u)), g = ofUnit(u).filter(x => x.ft.includes('pg')).length;
    return `<a class="ucard sq${'ZH'.includes(u) ? ' sq--off' : ' sq--off sq--tl'}" href="${href(floorPath(u, firstFree(u)))}" data-u="${u}"><div class="kick">${t('c.building')}</div><div class="letter">${u}</div><div class="name">${t('bld.name.' + u)}</div><div class="avail"><b>${s.av} <span style="font-size:1rem;color:var(--text-2);font-weight:400">${t('c.of')} ${s.n}</span></b><span>${t('c.available')}</span></div><div class="bar"><i style="width:${Math.round(100 * s.av / s.n)}%"></i></div><ul><li><span>${t('bld.floors')}</span><b>${U[u].floors}</b></li><li><span>${t('c.area')}</span><b>${dec(s.amin)}–${dec(s.amax)}${NB}${m2()}</b></li><li><span>${t('c.price_from')}</span><b>${s.pmin ? money(s.pmin) : t('c.on_request')}</b></li><li><span>${t('c.rooms')}</span><b>${s.rooms.join(' · ')}</b></li><li><span>${t('bld.river_garden')}</span><b>${s.river} · ${g}</b></li></ul><span class="link">${t('bld.choose_floor')}</span></a>`;
  }).join('');
  $$('.ucard', app).forEach(a => a.addEventListener('mouseenter', () => { if (window.innerWidth > 1100) show(a.dataset.u, null); }));
  // телефон: корпус → этажи
  $('#mfloors', app).innerHTML = UNITS.map(u => {
    let row = '';
    for (let i = U[u].floors; i >= 1; i--) { const fs = U[u].per_floor[i]; row += `<a href="${href(floorPath(u, i))}" class="${fs.avail ? '' : 'none'}" aria-label="${esc(t('bld.poly_aria', { u, f: i, a: fs.avail, n: fs.total }))}">${i}<small>${fs.avail}&nbsp;/&nbsp;${fs.total}</small></a>`; }
    return `<div class="u" id="mu-${u}"><div class="kick">${t('bld.m_unit', { u, a: U[u].avail, n: U[u].total })}</div><div class="row">${row}</div></div>`;
  }).join('');
  if (r.params.u) {
    if (window.innerWidth > 1100) show(r.params.u, null);
    else { const el = $('#mu-' + r.params.u, app); if (el) el.classList.add('hl'); show(r.params.u, null); }
    document.title = t('c.building') + ' ' + r.params.u + ' · Kvadrāts';
  }
  return {
    update(r2) { if (r2.page !== 'buildings') return false; if (r2.params.u) show(r2.params.u, null); return true; },
  };
}
