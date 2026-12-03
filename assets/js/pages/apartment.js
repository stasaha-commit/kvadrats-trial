// Страница лофта (ТЗ гл. 11, макет apartment.html; обновление v4: площадь внутри + лоджия, «Оставить заявку», без сроков): факты слева, план крупно (уровни рядом), связь справа.
// 3D: статичная картинка _full + кнопка «Повернуть» (three.js грузится по требованию). Вид из окон, положение на этаже,
// что входит, ипотечный калькулятор (одна функция mortgage), похожие, резерв 24 ч в модальном окне, избранное и сравнение.
import { planSrc, t, tp, href, esc, fmt, money, mortgage, area, aptArea, outKind, pm, leadModal, dec, m2, meters, no, apts, floorsData, summary, svgUrl, $, $$, NB, PHONE, PHONE_HREF, WA, stCls, stLabel, tags, floorPath, aptPath, S, roomsTxt, levelsTxt, img, fav, cmp, toast, modal, bindForm } from '../core.js';
import { TEAM } from './team.js';

export const cls = 'page-apt';
const ICON = {
  fav: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/></svg>',
  cmp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 7h10M4 12h16M4 17h7M18 5l3 3-3 3M9 15l-3 3 3 3"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.6M8.2 13.2l7.6 4.6"/></svg>',
};

function similarTo(a, items) {
  return items.filter(x => x.n !== a.n && x.s === 'A' && x.p)
    .map(x => ({ x, d: Math.abs(x.r - a.r) * 30 + Math.abs(x.a - a.a) + (x.l === a.l ? 0 : 15) + a.ft.filter(f => !x.ft.includes(f)).length * 8 + (x.c.some(c => a.c.includes(c)) ? 0 : 10) }))
    .sort((p, q) => p.d - q.d).slice(0, 3).map(p => p.x);
}
function wh(a, k) { const v = a.pv && a.pv[k]; return v ? `width="${v[0]}" height="${v[1]}" style="--ar:${(v[0] / v[1]).toFixed(4)}"` : ''; }
function manager(a) { return a.c.includes('river') ? TEAM[0] : (a.c.includes('top') || a.c.includes('garden')) ? TEAM[1] : a.c.includes('compact') ? TEAM[2] : TEAM[a.n % 3]; }

export async function render(app, r) {
  const [A, SM] = await Promise.all([apts(), summary()]);
  const a = A.byN[r.params.n];
  if (!a) { const nf = await import('./notfound.js'); return nf.render(app, r); }
  if (a.u !== r.params.u || a.f !== r.params.f) { location.replace(href(aptPath(a))); return; }
  const U = SM.units[a.u];
  const coll = a.c[0];
  const res = a.s !== 'A';
  const fmtKey = a.fmt || null;   // Г1: поле fmt из prepare_data.py
  const fmtName = fmtKey ? t('fmt.' + fmtKey + '.name') : '';
  const kicker = [fmtName, coll && t('coll.' + coll + '.name') !== fmtName ? t('coll.' + coll + '.name') : ''].filter(Boolean).join(' · ') + (fmtName || coll ? ' · ' : '') + t('apt.kick', { rooms: roomsTxt(a.r), levels: levelsTxt(a.l) });
  // образцы форматов (№ 255, № 283): к описанию добавляется текст карточки формата с главной
  const fmtSample = Object.entries(SM.formats || {}).find(([k, x]) => x.n === a.n);
  const title = t('apt.h1', { no: no(a.n) });
  document.title = title + ' · ' + area(a.ai || a.a) + ' · ' + t('c.building') + ' ' + a.u + ' · Kvadrāts';
  const mg = manager(a);
  // Г2: «комнаты для сна», если на плане уровня 2 два и больше помещений ≥ 9 м² (r2) и в лофте 3–4 комнаты;
  // иначе «место для сна и работы» (одна площадь наверху без перегородок). Нет подписей на уровне 2: по числу комнат
  const sleepRooms = a.r2 != null ? (a.r2 >= 2 && a.r >= 3) : a.r >= 3;
  const lvlCap = l => t('c.level_n', { l }) + ' · ' + (l === (a.cl || 1) ? t('apt.lvl_living') : a.k === 'mezzanine' ? t('apt.lvl_mezz') : sleepRooms ? t('apt.lvl_private') : t('apt.lvl_sleep_work'));
  const sim = similarTo(a, A.items);
  const pmTxt = a.p ? fmt(pm(a)) + NB + '€/' + m2() + ' · ' + t('apt.no_extras') + ' · ' + t('apt.price_list') : t('apt.price_list');
  const hasL2 = a.l === 2 && a.plan.f2;
  const simCards = sim.map(x => `<a class="ap-card" href="${href(aptPath(x))}">${x.d3 ? `<div class="mini3d">${x.l === 2 ? `<span class="lvl2">${t('c.plus_l2')}</span>` : ''}<img src="${x.d3.card}" alt="${esc(t('apt.alt3d', { n: x.n }))}" loading="lazy" width="1200" height="900"></div>` : ''}<span class="status ${stCls(x.s)}">${stLabel(x.s)}</span><h3 class="no">${no(x.n)}</h3><div class="meta">${t('c.building')} ${x.u} · ${t('c.floor_n', { f: x.f })} · ${aptArea(x)} · ${roomsTxt(x.r)} · ${levelsTxt(x.l)}${x.ft.includes('rv') ? ' · ' + t('ft.rv').toLowerCase() : ''}</div><div class="pr">${money(x.p)}</div></a>`).join('');
  const simSect = `<section class="sect" id="similar">
      <div class="head"><div><div class="kick">${t('apt.sim_k')}</div><h2 class="h2">${t('apt.sim_h')}</h2></div>${coll ? `<a class="link" href="${href('collections/' + coll)}">${t('apt.all_coll', { c: t('coll.' + coll + '.name') })}</a>` : ''}</div>
      <div class="similar">${simCards}</div>
      <div class="bottom-links"><a class="btn ghost" href="${href(floorPath(a.u, a.f))}">${t('apt.all_floor', { u: a.u, f: a.f })}</a><a class="btn ghost" href="${href('apartments?u=' + a.u)}">${t('apt.all_unit', { u: a.u })}</a></div>
    </section>`;
  const facts = [
    [t(a.as ? 'apt.f_area_in' : 'apt.f_area'), aptArea(a)], [t('c.rooms'), a.r], [t('c.levels'), a.l], [t('c.ceilings'), meters(3.2)],
    ...['lg', 'pb', 'pg', 'mz'].filter(f => a.ft.includes(f)).map(f => [t('ft.' + f), t('c.yes')]),
    ...(a.ft.includes('rv') || a.ft.includes('fw') ? [[t('apt.f_windows'), a.ft.includes('rv') ? t('apt.f_windows_rv') : t('apt.f_windows_fw')]] : []),
    [t('pass.finish'), t('apt.f_finish')],
    ...(a.p ? [[t('c.mortgage_from'), '≈ ' + fmt(mortgage(a.p)) + NB + t('c.per_month')]] : []),
  ];

  app.innerHTML = `
  <div class="container wide">
    <nav class="crumbs" aria-label="${esc(t('c.crumbs'))}"><a href="${href('apartments')}">${t('nav.lofts')}</a><span aria-hidden="true">›</span>${coll ? `<a href="${href('collections/' + coll)}">${t('coll.' + coll + '.name')}</a><span aria-hidden="true">›</span>` : ''}<a href="${href('apartments/' + a.u)}">${t('c.building')} ${a.u}</a><span aria-hidden="true">›</span><a href="${href(floorPath(a.u, a.f))}">${t('c.floor_cap', { f: a.f })}</a><span aria-hidden="true">›</span><b>${no(a.n)}</b></nav>
    <div class="apt-head">
      <div>
        <div class="kick">${esc(kicker)}</div>
        <h1 class="h1">${title}</h1>
        <div class="sub"><span class="status ${stCls(a.s)}">${stLabel(a.s)}</span><span>${t('apt.sub', { u: a.u, f: a.f, of: U.floors, l: levelsTxt(a.l) })}${a.ft.includes('rv') ? ' · ' + t('apt.f_windows_rv') : ''}</span></div>
      </div>
      <div class="pr sq sq--off"><div class="price num${a.p ? '' : ' onreq'}">${money(a.p)}</div><div class="pm">${pmTxt}</div></div>
    </div>
    ${res ? `<div class="res-note"><b>${t('apt.res_h')}</b> ${t('apt.res_p')}</div>` + simSect.replace('class="sect"', 'class="sect sim-top"') : ''}
    <div class="apt-grid">
      <aside class="facts">
        <dl>${facts.map(f => `<div class="row"><dt>${f[0]}</dt><dd>${f[1]}</dd></div>`).join('')}</dl>
        ${a.as ? `<p class="area-note small muted">${t('apt.area_note' + (a.as === 'plans' ? '' : '_est') + (outKind(a) === 'pb' ? '_pb' : ''))}</p>` : ''}
        <div class="tags">${tags(a)}${a.l === 2 ? `<span class="tag">${t('c.two_levels')}</span>` : ''}</div>
        <p class="desc">${fmtName ? `<b class="fmt-tag">${fmtName}</b> · ` : ''}${esc(a.desc[S.lang])}${fmtSample ? ' ' + t('fmt.' + fmtSample[0] + '.p') : ''}</p>
      </aside>
      <div class="planbox">
        <div class="tabs" role="toolbar" aria-label="${esc(t('apt.tabs_aria'))}">
          <button class="on" data-view="plan" aria-pressed="true">${t('apt.t_plan')}</button>
          ${hasL2 ? `<button class="m-only on" data-lvl="1" aria-pressed="true">${t('c.level_n', { l: 1 })}</button><button class="m-only" data-lvl="2" aria-pressed="false">${t('c.level_n', { l: 2 })}</button>` : ''}
          <span class="sep s1" aria-hidden="true"></span>
          <button class="on" data-furn="furnished" aria-pressed="true">${t('apt.t_furn')}</button><button data-furn="unfurnished" aria-pressed="false">${t('apt.t_unfurn')}</button>
          <span class="sep" aria-hidden="true"></span>
          ${a.d3 ? `<button data-view="3d" aria-pressed="false">3D</button>` : ''}<button data-view="floor" aria-pressed="false">${t('apt.t_floor')}</button><button data-view="window" aria-pressed="false">${t('apt.t_window')}</button>
        </div>
        <div class="plan-stage sq sq--off sq--tl" id="stage">
          <div class="orient"><span class="cmp" role="img" aria-label="${esc(t('floor.north'))}"></span></div>
          ${a.ft.includes('rv') ? `<span class="side-lbl top">${t('apt.side_rv')}</span>` : ''}
          <div class="view on" data-v="plan"><div class="levels${hasL2 ? '' : ' one'}">
            <figure class="l1">${hasL2 ? `<figcaption>${lvlCap(1)}</figcaption>` : ''}<img id="planImg" src="${a.plan.f1}" ${wh(a, 'f1')} alt="${esc(t('apt.plan_alt', { n: a.n, l: 1 }))}"></figure>
            ${hasL2 ? `<figure class="l2"><figcaption>${lvlCap(2)}</figcaption><img id="planImg2" src="${a.plan.f2}" ${wh(a, 'f2')} alt="${esc(t('apt.plan_alt', { n: a.n, l: 2 }))}"></figure>` : ''}
          </div></div>
          ${a.d3 ? `<div class="view threed-view" data-v="3d"><img src="${a.d3.full}" alt="${esc(t('apt.alt3d_full', { n: a.n }))}" width="1600" height="800" loading="lazy"></div>` : ''}
          <div class="view" data-v="floor"><div class="floorpos" id="floorpos"><p class="muted small">${t('c.loading')}</p></div></div>
          <div class="view" data-v="window">${a.ft.includes('rv') ? img('window_river_ice', t('apt.win_rv_alt'), { sizes: '(max-width:1100px) 100vw, 60vw', style: 'max-height:640px;width:100%;object-fit:cover' }) + `<p class="plan-note">${t('apt.win_rv_note')}</p>` : img('courtyard_garden', t('apt.win_cy_alt'), { sizes: '(max-width:1100px) 100vw, 60vw', style: 'max-height:640px;width:100%;object-fit:cover' }) + `<p class="plan-note">${t('apt.win_cy_note')}</p>`}</div>
        </div>
        <div class="plan-note"><span>${t('apt.plan_note')}</span><button class="link" id="pdfLink">${t('apt.pdf_plan')}</button></div>
      </div>
      <aside class="contact-card sq sq--off">
        <div class="kick">${t('apt.your_mgr')}</div>
        <div class="mgr">${img(mg.img, mg.name, { sizes: '64px' })}<div><b>${mg.name}</b><small>${t('team.' + mg.id + '.role')} · ${mg.langs.join(' · ')}</small><small><a href="${PHONE_HREF}">${PHONE.replace(/ /g, NB)}</a></small></div></div>
        <div class="acts">
          <button class="btn primary" id="leadBtn" type="button">${t('lead.btn')}</button>
          <a class="btn wa" href="${WA}?text=${encodeURIComponent(t('c.wa_apt', { n: a.n }))}" target="_blank" rel="noopener">WhatsApp</a>
          <a class="btn ghost" href="${PHONE_HREF}">${t('c.call')} ${PHONE.replace(/ /g, NB)}</a>
          <a class="btn ghost" href="${href('contacts?s=visit&apt=' + a.n)}">${t('c.book')}</a>
          <button class="btn ${res ? 'dark' : 'ghost'}" id="holdBtn">${res ? t('apt.notify') : t('apt.hold')}</button>
          <button class="btn ghost" id="pdfBtn">${t('apt.pdf')}</button>
        </div>
        <div class="icons">
          <button id="favBtn" aria-pressed="${fav.has(a.n)}" aria-label="${esc(t('apt.fav'))}" title="${esc(t('apt.fav'))}">${ICON.fav}</button>
          <button id="cmpBtn" aria-pressed="${cmp.has(a.n)}" aria-label="${esc(t('apt.cmp'))}" title="${esc(t('apt.cmp'))}">${ICON.cmp}</button>
          <button id="shareBtn" aria-label="${esc(t('apt.share'))}" title="${esc(t('apt.share'))}">${ICON.share}</button>
        </div>
        <p class="note">${res ? t('apt.res_note') : t('apt.hold_note')}</p>
      </aside>
    </div>

    ${a.ft.includes('rv') ? `<section class="sect" id="views">
      <div class="head"><div><div class="kick">${t('apt.views_k')}</div><h2 class="h2">${t('apt.views_h')}</h2></div><span class="muted small">${t('apt.views_note')}</span></div>
      <div class="views">
        <div class="fig parallax">${img('balcony_river_afternoon', t('apt.v1_alt'), { sizes: '(max-width:767px) 100vw, 60vw' })}<div class="cap"><div class="kick photo">${t('apt.v1_k')}</div>${t('apt.v1')}</div></div>
        <div class="fig parallax">${img('balcony_river_morning', t('apt.v2_alt'), { sizes: '(max-width:767px) 100vw, 40vw' })}<div class="cap"><div class="kick photo">${t('apt.v2_k')}</div>${t('apt.v2')}</div></div>
      </div>
    </section>` : ''}

    ${a.d3 ? `<section class="sect threed-sect" id="threed">
      <div class="threed">
        <div class="fig" id="v3box"><img src="${a.d3.full}" alt="${esc(t('apt.alt3d_full', { n: a.n }))}" width="1600" height="800" loading="lazy" id="v3img"><div class="v3stage" id="v3stage" hidden></div></div>
        <div>
          <div class="kick">${t('apt.d3_k')}</div>
          <h2 class="h2">${a.l === 2 ? t('apt.d3_h2') : t('apt.d3_h1')}</h2>
          <p class="lead" style="font-size:1.125rem;margin-top:12px">${t('apt.d3_p')}</p>
          <div class="ctl" id="v3ctl"><button class="btn primary sm" id="v3rot">↻ ${t('apt.rotate')}</button></div>
          <div class="ctl" id="v3more" hidden>
            ${a.l === 2 ? `<span class="seg" role="group" aria-label="${esc(t('c.levels'))}"><button class="btn ghost sm" data-lv="1">${t('c.level_n', { l: 1 })}</button><button class="btn ghost sm" data-lv="2">${t('c.level_n', { l: 2 })}</button><button class="btn ghost sm on" data-lv="both">${t('apt.both')}</button></span>` : ''}
            <button class="btn ghost sm" id="v3walls" aria-pressed="false">${t('apt.walls_full')}</button>
            <button class="btn ghost sm" id="v3left" aria-label="${esc(t('apt.turn_left'))}">←</button><button class="btn ghost sm" id="v3right" aria-label="${esc(t('apt.turn_right'))}">→</button>
            <button class="btn ghost sm" id="v3fs">${t('apt.fullscreen')}</button>
          </div>
          <p class="small muted" id="v3hint" hidden>${t('apt.d3_hint')}</p>
        </div>
      </div>
    </section>` : ''}

    <section class="sect" id="incl">
      <div class="head"><div><div class="kick">${t('apt.incl_k')}</div><h2 class="h2">${t('apt.incl_h')}</h2></div></div>
      <div class="incl">
        <div><div class="kick">${a.p ? t('apt.incl_in', { p: money(a.p) }) : t('apt.incl_in0')}</div><ul><li>${t('apt.i1')}<span>${t('apt.included')}</span></li><li>${t('apt.i2', { l: levelsTxt(a.l) })}<span>${t('apt.included')}</span></li>${a.ft.filter(f => ['lg', 'pb', 'pg', 'mz'].includes(f)).map(f => `<li>${t('ft.' + f)}<span>${t('apt.included')}</span></li>`).join('')}</ul></div>
        <div><div class="kick">${t('apt.optional')}</div><ul><li>${t('apt.o1')}<span>${t('apt.on_req')}</span></li><li>${t('apt.o2')}<span>${t('apt.on_req')}</span></li><li>${t('apt.o3')}<span>${t('apt.on_req')}</span></li><li>${t('apt.o4')}<span>${t('apt.to_pub')}</span></li></ul></div>
      </div>
    </section>

    ${a.p ? `<section class="sect" id="calc">
      <div class="head"><div><div class="kick">${t('apt.calc_k')}</div><h2 class="h2">${t('apt.calc_h')}</h2></div></div>
      <div class="calc">
        <label class="field"><span>${t('apt.dp')} · <i class="val" id="dpV"></i></span><input type="range" id="dp" min="5" max="50" value="15"></label>
        <label class="field"><span>${t('apt.term')} · <i class="val" id="trV"></i></span><input type="range" id="tr" min="5" max="30" value="30"></label>
        <label class="field"><span>${t('apt.rate')} · <i class="val" id="rtV"></i></span><input type="range" id="rt" min="2" max="8" step="0.1" value="3.9"></label>
        <div class="res" aria-live="polite"><div class="price num" id="pay"></div><small id="paySmall"></small></div>
      </div>
    </section>` : ''}

    ${res ? '' : simSect}
  </div>`;

  planSrc($('#planImg', app), a.plan.f1); if (hasL2) planSrc($('#planImg2', app), a.plan.f2);
  // ---------- вкладки плана ----------
  const stage = $('#stage', app);
  function press(sel, b) { $$(sel, app).forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); }
  $$('.tabs [data-view]', app).forEach(b => b.addEventListener('click', () => {
    press('.tabs [data-view]', b);
    $$('.plan-stage .view', app).forEach(v => v.classList.toggle('on', v.dataset.v === b.dataset.view));
    $$('.tabs [data-furn], .tabs [data-lvl], .tabs .sep.s1', app).forEach(x => { x.hidden = b.dataset.view !== 'plan'; });
    if (b.dataset.view === 'floor') floorPos();
  }));
  $$('.tabs [data-furn]', app).forEach(b => b.addEventListener('click', () => {
    press('.tabs [data-furn]', b);
    const k = b.dataset.furn === 'furnished' ? 'f' : 'u';
    planSrc($('#planImg', app), a.plan[k + '1'] || a.plan.f1);
    const i2 = $('#planImg2', app); if (i2) planSrc(i2, a.plan[k + '2'] || a.plan.f2);
  }));
  $$('.tabs [data-lvl]', app).forEach(b => b.addEventListener('click', () => { press('.tabs [data-lvl]', b); stage.classList.toggle('show-l2', b.dataset.lvl === '2'); }));

  // положение на этаже: план этажа с подсвеченной квартирой
  let fpDone = false;
  async function floorPos() {
    if (fpDone) return; fpDone = true;
    try {
      const FL = await floorsData();
      const F = FL[a.u + a.f];
      const lv = Object.keys(F.levels).find(k => F.levels[k].apts.some(p => p.n === a.n)) || '1';
      const L = F.levels[lv], P = L.apts.find(p => p.n === a.n);
      const url = await svgUrl(L.svg);
      $('#floorpos', app).innerHTML = `<div class="fp-in"><img src="${url}" alt="${esc(t('apt.floor_alt', { u: a.u, f: a.f, n: a.n }))}"><svg viewBox="${L.vb}" preserveAspectRatio="none" aria-hidden="true">${P ? `<polygon points="${P.pts}"/>` : ''}</svg></div><a class="link" href="${href(floorPath(a.u, a.f) + '?sel=' + a.n)}">${t('apt.open_floor', { u: a.u, f: a.f })}</a>`;
    } catch (e) { $('#floorpos', app).innerHTML = `<a class="link" href="${href(floorPath(a.u, a.f))}">${t('apt.open_floor', { u: a.u, f: a.f })}</a>`; }
  }

  // ---------- калькулятор ----------
  if (a.p) {
    const calc = () => {
      const dp = +$('#dp', app).value, tr = +$('#tr', app).value, rt = +$('#rt', app).value;
      $('#dpV', app).textContent = dp + NB + '%';
      $('#trV', app).textContent = tp('apt.years_n', tr);
      $('#rtV', app).textContent = dec(rt.toFixed(1)) + NB + '%';
      $('#pay', app).textContent = '≈ ' + fmt(mortgage(a.p, dp, rt, tr)) + NB + '€';
      $('#paySmall', app).textContent = t('apt.pay_small', { loan: fmt(a.p * (1 - dp / 100)) + NB + '€' });
    };
    ['dp', 'tr', 'rt'].forEach(i => $('#' + i, app).addEventListener('input', calc)); calc();
  }

  // ---------- действия ----------
  $('#leadBtn', app).addEventListener('click', () => leadModal(a.n));
  $('#holdBtn', app).addEventListener('click', e => holdModal(a, res, e.currentTarget));
  const pdf = () => modal(`<h2 class="h3">${t('apt.pdf_h')}</h2><p class="muted">${t('apt.pdf_p', { n: a.n })}</p><div class="btns"><a class="btn primary" href="${WA}?text=${encodeURIComponent(t('apt.pdf_wa', { n: a.n }))}" target="_blank" rel="noopener">${t('apt.pdf_ask')}</a><button class="btn ghost" data-close>${t('c.close')}</button></div>`);
  $('#pdfBtn', app).addEventListener('click', pdf);
  $('#pdfLink', app).addEventListener('click', pdf);
  $('#favBtn', app).addEventListener('click', e => { const on = fav.toggle(a.n); e.currentTarget.setAttribute('aria-pressed', on); toast(on ? t('apt.fav_on', { n: a.n }) : t('apt.fav_off', { n: a.n })); });
  $('#cmpBtn', app).addEventListener('click', e => { const on = cmp.toggle(a.n); e.currentTarget.setAttribute('aria-pressed', on); toast(on ? t('apt.cmp_on', { n: cmp.list().length }) : t('apt.cmp_off')); });
  $('#shareBtn', app).addEventListener('click', async () => {
    const url = location.href;
    try { if (navigator.share) { await navigator.share({ title: document.title, url }); return; } await navigator.clipboard.writeText(url); toast(t('apt.copied')); }
    catch (e) { toast(url); }
  });

  // ---------- 3D: «Повернуть» ----------
  let v3 = null;
  const rot = $('#v3rot', app);
  if (rot) rot.addEventListener('click', async () => {
    if (v3) return;
    rot.disabled = true; rot.textContent = t('c.loading');
    const box = $('#v3box', app), st = $('#v3stage', app);
    st.hidden = false; box.classList.add('live');
    try {
      const { mount3d } = await import('../viewer3d.js');
      v3 = await mount3d(st, a.d3.json, {});
      $('#v3img', app).hidden = true;
      $('#v3ctl', app).hidden = true; $('#v3more', app).hidden = false; $('#v3hint', app).hidden = false;
    } catch (e) {
      console.warn('3D', e); st.hidden = true; box.classList.remove('live'); rot.disabled = false; rot.textContent = '↻ ' + t('apt.rotate'); toast(t('apt.d3_fail'));
    }
  });
  $$('#v3more [data-lv]', app).forEach(b => b.addEventListener('click', () => { press('#v3more [data-lv]', b); v3 && v3.setLevel(b.dataset.lv); }));
  const wb = $('#v3walls', app);
  if (wb) wb.addEventListener('click', () => { const on = wb.getAttribute('aria-pressed') !== 'true'; wb.setAttribute('aria-pressed', on); wb.classList.toggle('on', on); v3 && v3.setWalls(on ? 'full' : 'cut'); });
  const l = $('#v3left', app), rr = $('#v3right', app), fs = $('#v3fs', app);
  if (l) l.addEventListener('click', () => v3 && v3.rotate(-30));
  if (rr) rr.addEventListener('click', () => v3 && v3.rotate(30));
  if (fs) fs.addEventListener('click', () => { const b = $('#v3box', app); if (document.fullscreenElement) document.exitFullscreen(); else if (b.requestFullscreen) b.requestFullscreen(); });
  const onFs = () => { if (v3) setTimeout(() => v3.resize(), 60); };
  document.addEventListener('fullscreenchange', onFs);

  return { destroy() { if (v3) v3.destroy(); document.removeEventListener('fullscreenchange', onFs); } };
}

// резерв на 24 часа: модальное подтверждение и форма (ничего не отправляется)
function holdModal(a, res, btn) {
  modal(`<div class="kick">${no(a.n)} · ${money(a.p)}</div>
    <h2 class="h3" style="margin:8px 0 12px">${res ? t('apt.notify_h') : t('apt.hold_h')}</h2>
    <p class="muted small">${res ? t('apt.notify_p') : t('apt.hold_p')}</p>
    <form class="form-m" id="holdForm">
      <label class="field"><span>${t('form.name')} *</span><input name="name" required autocomplete="name"></label>
      <label class="field"><span>${t('form.phone')} *</span><input name="phone" type="tel" required autocomplete="tel" placeholder="+371"></label>
      <label class="check"><input type="checkbox" name="consent" required> <span>${t('form.consent')}</span></label>
      <div class="btns"><button class="btn primary" type="submit">${res ? t('apt.notify_send') : t('apt.hold_send')}</button><button class="btn ghost" type="button" data-close>${t('c.cancel')}</button></div>
      <div class="ok" role="status"><b style="font-weight:500">${t('form.ok_h')}</b> ${res ? t('apt.notify_ok') : t('apt.hold_ok', { n: a.n })}</div>
    </form>`, box => {
    const f = $('#holdForm', box);
    bindForm(f, { form: res ? 'notify' : 'hold24h', apartment: a.n });
    f.addEventListener('submit', () => setTimeout(() => {
      if (!f.classList.contains('sent')) return;
      f.querySelectorAll('input, button[type=submit]').forEach(x => { x.disabled = true; });
      if (btn && !res) { btn.textContent = t('apt.hold_done'); btn.disabled = true; btn.classList.add('dark'); }
    }, 0));
    $('input', f).focus();
  });
}
