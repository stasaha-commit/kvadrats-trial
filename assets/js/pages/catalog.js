// Каталог (ТЗ гл. 9, макет catalog.html): коллекции-фильтры, фильтры (корпус, этаж, комнаты, площадь, цена, уровни, признаки),
// карточки с 3D-миниатюрами или таблица с липким заголовком, сортировка, «только свободные», пустая выдача,
// избранное и сравнение (localStorage). Состояние фильтров в адресе: ссылка открывает ту же подборку.
import { collVars, t, tp, href, esc, fmt, money, mortgage, area, aptArea, aptAreaShort, dec, m2, no, apts, summary, $, $$, NB, stCls, stLabel, tags, aptPath, S, roomsTxt, levelsTxt, fav, cmp, modal, toast, store } from '../core.js';

export const cls = 'page-cat';
const COLLS = ['river', 'garden', 'compact', 'top'];
const FTS = ['rv', 'pg', 'mz', 'fw', 'lg', 'pb'];
const SORTS = ['p', '-p', 'a', '-a', 'f', '-f', 'pm', '-pm', 'n'];
const PAGE = 24;

function fromQuery(r) {
  const q = r.q, list = k => (q.get(k) || '').split(',').filter(Boolean);
  return {
    c: r.params.c && COLLS.includes(r.params.c) ? r.params.c : (COLLS.includes(q.get('c')) ? q.get('c') : null),
    u: list('u'), f: list('f'), r: list('r'), ft: list('ft').filter(x => FTS.includes(x)),
    l2: q.get('l2') === '1', all: q.get('all') === '1', fav: q.get('fav') === '1', ids: /\d/.test(q.get('fav') || '') && q.get('fav') !== '1' ? list('fav').map(Number).filter(Boolean) : null,
    amin: +q.get('amin') || null, amax: +q.get('amax') || null, pmin: +q.get('pmin') || null, pmax: +q.get('pmax') || null,
    s: SORTS.includes(q.get('s')) ? q.get('s') : 'p', v: q.get('v') === 'table' ? 'table' : 'cards',
  };
}
function toQuery(F) {
  const q = new URLSearchParams();
  if (F.u.length) q.set('u', F.u.join(',')); if (F.f.length) q.set('f', F.f.join(',')); if (F.r.length) q.set('r', F.r.join(','));
  if (F.ft.length) q.set('ft', F.ft.join(',')); if (F.l2) q.set('l2', '1'); if (F.all) q.set('all', '1'); if (F.ids) q.set('fav', F.ids.join(',')); else if (F.fav) q.set('fav', '1');
  ['amin', 'amax', 'pmin', 'pmax'].forEach(k => { if (F[k]) q.set(k, F[k]); });
  if (F.s !== 'p') q.set('s', F.s); if (F.v === 'table') q.set('v', 'table');
  const s = q.toString();
  return (F.c ? 'collections/' + F.c : 'apartments') + (s ? '?' + s : '');
}

export async function render(app, r) {
  const [A, SM] = await Promise.all([apts(), summary()]);
  const C = SM.collections, T0 = SM.totals;
  let F = fromQuery(r), shown = PAGE;

  app.innerHTML = `
  <div class="container wide">
    <div class="cat-head">
      <div><div class="kick mk" id="catKick">${t('cat.kick')}</div><h1 class="h1" id="catH1"></h1><p class="coll-lead muted" id="collLead" hidden></p></div>
      <a class="btn ghost" href="${href('buildings')}">${t('c.choose_plan')}</a>
    </div>
    <div class="coll" id="collections" role="group" aria-label="${esc(t('nav.collections'))}">
      ${COLLS.map(c => `<button data-c="${c}" aria-pressed="false"><span class="h3">${t('coll.' + c + '.name')}</span><small>${t('coll.' + c + '.short', collVars(C[c]))} · ${t('c.from')} ${money(C[c].price_from)} · ${tp('c.avail_n', C[c].avail)}</small></button>`).join('')}
    </div>
    <div class="cat-grid">
      <aside class="filters" id="filters" aria-label="${esc(t('cat.filters'))}">
        <button class="closef" id="closef" aria-label="${esc(t('c.close'))}">×</button>
        <div class="grp"><div class="kick" id="lbU">${t('c.building')}</div><div class="chips" data-f="u" role="group" aria-labelledby="lbU">${['Z', 'I', 'H', 'F'].map(v => `<button class="chip" data-v="${v}" aria-pressed="false">${v}</button>`).join('')}</div></div>
        <div class="grp"><div class="kick" id="lbF">${t('c.floor')}</div><div class="chips" data-f="f" role="group" aria-labelledby="lbF">${[1, 2, 3, 4, 5, 6].map(v => `<button class="chip" data-v="${v}" aria-pressed="false">${v}</button>`).join('')}</div></div>
        <div class="grp"><div class="kick" id="lbR">${t('c.rooms')}</div><div class="chips" data-f="r" role="group" aria-labelledby="lbR">${[1, 2, 3, 4].map(v => `<button class="chip" data-v="${v}" aria-pressed="false">${v}</button>`).join('')}</div></div>
        <div class="grp"><div class="kick">${t('c.area_col', { m2: m2() })}</div><div class="range"><input id="amin" type="number" inputmode="decimal" placeholder="${dec(T0.area_min)}" min="30" max="162" aria-label="${esc(t('cat.area_min'))}"><span aria-hidden="true">–</span><input id="amax" type="number" inputmode="decimal" placeholder="${dec(T0.area_max)}" min="30" max="162" aria-label="${esc(t('cat.area_max'))}"></div></div>
        <div class="grp"><div class="kick">${t('c.price_col')}</div><div class="range"><input id="pmin" type="number" inputmode="numeric" placeholder="${fmt(T0.min_price)}" step="10000" aria-label="${esc(t('cat.price_min'))}"><span aria-hidden="true">–</span><input id="pmax" type="number" inputmode="numeric" placeholder="${fmt(T0.price_to)}" step="10000" aria-label="${esc(t('cat.price_max'))}"></div></div>
        <fieldset class="grp"><legend class="kick">${t('cat.features')}</legend>
          ${FTS.map(f => `<label class="check"><input type="checkbox" data-ft="${f}"> <span>${t('ft.' + f)}</span></label>`).join('')}
          <label class="check"><input type="checkbox" id="l2"> <span>${t('c.two_levels')}</span></label>
        </fieldset>
        <div class="grp"><label class="check"><input type="checkbox" id="onlyAv"> <span>${t('cat.only_av')}</span></label></div>
        <div class="foot"><span class="n" id="fN" aria-live="polite"></span><button class="link" id="reset" style="border:0">${t('cat.reset')}</button></div>
        <button class="btn primary showres" id="showRes"></button>
      </aside>
      <section aria-labelledby="found">
        <div class="toolbar">
          <h2 class="found" id="found" aria-live="polite"></h2>
          <div class="right">
            <button class="btn ghost sm fbtn" id="openf" aria-controls="filters">${t('cat.filters')}</button>
            <button class="btn ghost sm" id="favOnly" aria-pressed="false" aria-label="${esc(t('cat.favs'))}">♡ <span id="favN"></span></button><button class="btn ghost sm" id="shareFav" hidden>${t('cat.share')}</button>
            <button class="btn ghost sm" id="cmpBtn"></button>
            <label class="small muted sortl"><span>${t('cat.sort')}</span> <select id="sort">${SORTS.map(s => `<option value="${s}">${t('cat.s.' + s.replace('-', 'd_'))}</option>`).join('')}</select></label>
            <div class="view" role="group" aria-label="${esc(t('cat.view'))}"><button data-view="cards" aria-pressed="true" class="on">${t('cat.cards')}</button><button data-view="table" aria-pressed="false">${t('cat.table')}</button></div>
          </div>
        </div>
        <div class="shared panel" id="shared" hidden></div>
        <div class="active-chips" id="active"></div>
        <div class="cards" id="cards"></div>
        <div class="more"><button class="btn ghost" id="more"></button></div>
        <div class="tbl"><div class="tscroll"><table class="t" id="tbl">
          <thead><tr><th data-k="n" scope="col"><button>${t('c.no_col')}</button></th><th scope="col">3D</th><th data-k="u" scope="col">${t('c.building')}</th><th data-k="f" scope="col"><button>${t('c.floor')}</button></th><th data-k="r" scope="col">${t('c.rooms')}</th><th class="r" data-k="a" scope="col"><button>${t('c.area_col', { m2: m2() })}</button></th><th class="r" data-k="p" scope="col"><button>${t('c.price_col')}</button></th><th class="r" data-k="pm" scope="col"><button>€/${m2()}</button></th><th scope="col">${t('cat.features')}</th><th scope="col">${t('c.status')}</th><th scope="col"><span class="sr">${t('c.open')}</span></th></tr></thead>
          <tbody></tbody>
        </table></div></div>
        <div class="empty" id="empty"><h3 class="h3" style="margin-bottom:8px">${t('cat.empty_h')}</h3><p class="muted small">${t('cat.empty_p')}</p><div class="btns" style="justify-content:center;margin-top:16px"><button class="btn primary" id="emptyReset">${t('cat.reset')}</button><a class="btn ghost" href="${href('buildings')}">${t('c.choose_plan')}</a></div></div>
      </section>
    </div>
  </div>`;

  const COLL = c => x => x.c.includes(c);
  function filtered() {
    const favs = fav.list();
    const k = F.s.replace('-', ''), d = F.s[0] === '-' ? -1 : 1;
    const val = x => k === 'pm' ? x.pm : x[k];
    return A.items.filter(x => {
      if (F.ids) return F.ids.includes(x.n);   // подборка по ссылке: ровно эти квартиры
      if (!F.all && x.s !== 'A') return false;
      if (F.fav && !favs.includes(x.n)) return false;
      if (F.c && !COLL(F.c)(x)) return false;
      if (F.u.length && !F.u.includes(x.u)) return false;
      if (F.f.length && !F.f.includes(String(x.f))) return false;
      if (F.r.length && !F.r.includes(String(x.r))) return false;
      if (F.amin && x.a < F.amin) return false; if (F.amax && x.a > F.amax) return false;
      if (F.pmin && (!x.p || x.p < F.pmin)) return false; if (F.pmax && (!x.p || x.p > F.pmax)) return false;
      if (F.l2 && x.l !== 2) return false;
      for (const f of F.ft) if (!x.ft.includes(f)) return false;
      return true;
    }).sort((a, b) => {
      // свободные сначала, резервы в конце
      if (a.s !== b.s) return a.s === 'A' ? -1 : b.s === 'A' ? 1 : 0;
      const va = val(a), vb = val(b); if (va == null) return 1; if (vb == null) return -1;
      return (va - vb) * d || a.n - b.n;
    });
  }
  const lvl2 = x => x.l === 2 ? `<span class="lvl2">${t('c.plus_l2')}</span>` : '';
  function card(x) {
    const res = x.s !== 'A', isFav = fav.has(x.n);
    return `<article class="ap-card sq${x.n % 2 ? ' sq--off' : ' sq--off sq--tl'}${res ? ' res' : ''}"><div class="mini mini3d">${x.d3 ? `<img src="${x.d3.card}" alt="" loading="lazy" width="1200" height="900">` : `<span class="ph">${x.n}</span>`}${lvl2(x)}</div><button class="fav" data-fav="${x.n}" aria-pressed="${isFav}" aria-label="${esc(t('apt.fav') + ': ' + no(x.n))}">${isFav ? '♥' : '♡'}</button><div class="top"><span class="status ${stCls(x.s)}">${stLabel(x.s)}</span><span class="small muted">${x.u} · ${t('c.floor_n', { f: x.f })}</span></div><h3 class="no"><a class="stretch" href="${href(aptPath(x))}">${no(x.n)}</a></h3><div class="meta">${aptArea(x)} · ${roomsTxt(x.r)} · ${levelsTxt(x.l)}</div><div class="tags">${tags(x)}</div><div class="pr"><b>${money(x.p)}</b><span>${x.p ? fmt(x.pm) + NB + '€/' + m2() + ' · ≈ ' + fmt(mortgage(x.p)) + NB + t('c.per_month_s') : (res ? t('cat.notify') : '')}</span></div></article>`;
  }
  function render2() {
    const L = filtered();
    const cnt = F.ids ? { total: L.length, avail: L.filter(x => x.s === 'A').length } : F.c ? C[F.c] : T0;   // п. 7: у коллекции свои живые цифры
    $('#catH1', app).innerHTML = (F.ids ? t('cat.shared_h') : F.c ? t('coll.' + F.c + '.name') : t('cat.h1')) + ` <small>${t('cat.total', { n: tp('c.lofts_n', cnt.total), a: tp('c.avail_n', cnt.avail) })}</small>`;
    const sh = $('#shared', app); sh.hidden = !F.ids;
    if (F.ids) sh.innerHTML = `<span>${t('cat.shared_p', { n: F.ids.length })}</span><button class="btn ghost sm" id="saveFav">${t('cat.save_favs')}</button><a class="btn ghost sm" href="${href('apartments')}">${t('cat.all_apts')}</a>`;
    $('#shareFav', app).hidden = !(F.fav && fav.list().length);
    $('#catKick', app).textContent = F.c ? t('c.collection') : t('cat.kick');
    const cl = $('#collLead', app); cl.hidden = !F.c; if (F.c) cl.innerHTML = t('coll.' + F.c + '.lead', collVars(C[F.c]));
    document.title = (F.c ? t('coll.' + F.c + '.name') : t('cat.title')) + ' · Kvadrāts';
    $('#found', app).textContent = tp('cat.found_n', L.length);
    $('#fN', app).textContent = tp('cat.found_n', L.length);
    $('#showRes', app).textContent = t('cat.show_res', { n: L.length });
    $('#empty', app).classList.toggle('show', !L.length);
    $('#cards', app).innerHTML = L.slice(0, shown).map(card).join('');
    const more = $('#more', app); more.parentNode.style.display = L.length > shown ? '' : 'none';
    more.textContent = t('cat.more', { n: Math.min(PAGE, L.length - shown), of: L.length });
    $('#tbl tbody', app).innerHTML = L.map(x => {
      const res = x.s !== 'A';
      return `<tr class="${res ? 'res' : ''}" data-n="${x.n}"><td class="n"><b>${x.n}<small>${x.u} · ${x.f}</small></b></td><td>${x.d3 ? `<div class="mini3d"><img src="${x.d3.card}" alt="" loading="lazy" width="72" height="54"></div>` : ''}</td><td>${x.u}</td><td>${x.f}</td><td>${x.r}</td><td class="r">${aptAreaShort(x)}</td><td class="r">${x.p ? fmt(x.p) : '—'}</td><td class="r">${x.pm ? fmt(x.pm) : '—'}</td><td class="fts">${x.ft.map(f => esc(t('ft.' + f))).join(', ')}</td><td><span class="status ${stCls(x.s)}">${stLabel(x.s)}</span></td><td class="r"><a class="link" href="${href(aptPath(x))}">${t('c.open')}<span class="sr"> ${no(x.n)}</span></a></td></tr>`;
    }).join('');
    const k = F.s.replace('-', '');
    $$('#tbl th[data-k]', app).forEach(th => { const on = th.dataset.k === k; th.classList.toggle('sorted', on); th.classList.toggle('desc', on && F.s[0] === '-'); if (on) th.setAttribute('aria-sort', F.s[0] === '-' ? 'descending' : 'ascending'); else th.removeAttribute('aria-sort'); });
    // активные фильтры чипами
    const ac = [];
    if (F.c) ac.push(['c', F.c, t('coll.' + F.c + '.name')]);
    F.u.forEach(v => ac.push(['u', v, t('c.building') + ' ' + v]));
    F.f.forEach(v => ac.push(['f', v, t('c.floor_cap', { f: v })]));
    F.r.forEach(v => ac.push(['r', v, roomsTxt(+v)]));
    F.ft.forEach(v => ac.push(['ft', v, t('ft.' + v)]));
    if (F.l2) ac.push(['l2', 1, t('c.two_levels')]);
    if (F.amin || F.amax) ac.push(['a', 1, t('c.area') + ' ' + (F.amin || '…') + '–' + (F.amax || '…') + NB + m2()]);
    if (F.pmin || F.pmax) ac.push(['p', 1, t('c.price') + ' ' + (F.pmin ? fmt(F.pmin) : '…') + '–' + (F.pmax ? fmt(F.pmax) : '…') + NB + '€']);
    if (F.all) ac.push(['all', 1, t('cat.incl_res')]);
    if (F.fav) ac.push(['fav', 1, t('cat.favs')]);
    $('#active', app).innerHTML = ac.map(c => `<button class="chip on" data-k="${c[0]}" data-v="${c[1]}" aria-label="${esc(t('cat.remove') + ': ' + c[2])}">${esc(c[2])} ✕</button>`).join('');
    syncControls();
    const favN = fav.list().length; $('#favN', app).textContent = favN; $('#favOnly', app).hidden = !favN && !F.fav;
    const cn = cmp.list().length; $('#cmpBtn', app).hidden = !cn; $('#cmpBtn', app).textContent = t('cat.compare', { n: cn });
  }
  function syncControls() {
    $$('.coll button', app).forEach(b => { const on = b.dataset.c === F.c; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    $$('.chips', app).forEach(g => $$('.chip', g).forEach(b => { const on = F[g.dataset.f].includes(b.dataset.v); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }));
    $$('[data-ft]', app).forEach(c => { c.checked = F.ft.includes(c.dataset.ft); });
    $('#l2', app).checked = F.l2; $('#onlyAv', app).checked = !F.all;
    ['amin', 'amax', 'pmin', 'pmax'].forEach(k => { const i = $('#' + k, app); if (document.activeElement !== i) i.value = F[k] || ''; });
    $('#sort', app).value = F.s;
    $$('.view button', app).forEach(b => { const on = b.dataset.view === F.v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    document.body.classList.toggle('is-table', F.v === 'table');
    $('#favOnly', app).setAttribute('aria-pressed', F.fav); $('#favOnly', app).classList.toggle('on', F.fav);
  }
  // изменение фильтра: адрес обновляется без перерисовки страницы (ссылка = та же подборка)
  function apply(resetPage = true) {
    if (resetPage) shown = PAGE;
    const t0 = performance.now();
    history.replaceState(null, '', href(toQuery(F)));
    render2();
    console.log('[catalog] ' + Math.round(performance.now() - t0) + ' ms');
  }

  $$('.chips', app).forEach(g => g.addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; const k = g.dataset.f, v = b.dataset.v, i = F[k].indexOf(v); if (i < 0) F[k].push(v); else F[k].splice(i, 1); apply(); }));
  $$('[data-ft]', app).forEach(c => c.addEventListener('change', () => { F.ft = FTS.filter(f => $('[data-ft="' + f + '"]', app).checked); apply(); }));
  $('#l2', app).addEventListener('change', e => { F.l2 = e.target.checked; apply(); });
  $('#onlyAv', app).addEventListener('change', e => { F.all = !e.target.checked; apply(); });
  let it = 0;
  ['amin', 'amax', 'pmin', 'pmax'].forEach(id => $('#' + id, app).addEventListener('input', e => { F[id] = +e.target.value || null; clearTimeout(it); it = setTimeout(apply, 250); }));
  $('#sort', app).addEventListener('change', e => { F.s = e.target.value; apply(false); });
  $('#more', app).addEventListener('click', () => { shown += PAGE; render2(); });
  const reset = () => { F = { c: null, u: [], f: [], r: [], ft: [], l2: false, all: false, fav: false, amin: null, amax: null, pmin: null, pmax: null, s: 'p', v: F.v }; apply(); };
  $('#reset', app).addEventListener('click', reset);
  $('#emptyReset', app).addEventListener('click', reset);
  $('#active', app).addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return; const k = b.dataset.k, v = b.dataset.v;
    if (k === 'c') F.c = null; else if (k === 'l2') F.l2 = false; else if (k === 'all') F.all = false; else if (k === 'fav') F.fav = false;
    else if (k === 'a') F.amin = F.amax = null; else if (k === 'p') F.pmin = F.pmax = null;
    else F[k].splice(F[k].indexOf(v), 1);
    apply();
  });
  $$('.coll button', app).forEach(b => b.addEventListener('click', () => { F.c = F.c === b.dataset.c ? null : b.dataset.c; apply(); }));
  $$('.view button', app).forEach(b => b.addEventListener('click', () => { F.v = b.dataset.view; apply(false); }));
  $$('#tbl th[data-k] button', app).forEach(b => b.addEventListener('click', () => { const k = b.parentNode.dataset.k; F.s = F.s === k ? '-' + k : k; apply(false); }));
  $('#tbl tbody', app).addEventListener('click', e => { const tr = e.target.closest('tr'); if (tr && !e.target.closest('a')) location.hash = href(aptPath(A.byN[+tr.dataset.n])).slice(1); });
  $('#cards', app).addEventListener('click', e => {
    const b = e.target.closest('[data-fav]'); if (!b) return;
    e.preventDefault(); const n = +b.dataset.fav, on = fav.toggle(n);
    b.setAttribute('aria-pressed', on); b.textContent = on ? '♥' : '♡';
    const favN = fav.list().length; $('#favN', app).textContent = favN; $('#favOnly', app).hidden = !favN && !F.fav;
    toast(on ? t('apt.fav_on', { n }) : t('apt.fav_off', { n }));
  });
  $('#favOnly', app).addEventListener('click', () => { F.fav = !F.fav; F.ids = null; apply(); });
  $('#shareFav', app).addEventListener('click', () => shareLink(location.href.split('#')[0] + href('apartments?fav=' + fav.list().join(','))));
  $('#shared', app).addEventListener('click', e => {
    if (!e.target.closest('#saveFav')) return;
    F.ids.forEach(n => { if (!fav.has(n)) fav.toggle(n); });
    toast(t('cat.saved', { n: F.ids.length }));
    F.ids = null; F.fav = true; apply();
  });
  $('#cmpBtn', app).addEventListener('click', () => compareModal(A));
  const fl = $('#filters', app);
  $('#openf', app).addEventListener('click', () => { fl.classList.add('open'); document.body.classList.add('filters-open'); $('#closef', app).focus(); });
  const closeF = () => { fl.classList.remove('open'); document.body.classList.remove('filters-open'); };
  $('#closef', app).addEventListener('click', closeF);
  $('#showRes', app).addEventListener('click', () => { closeF(); $('#found', app).scrollIntoView({ block: 'start' }); });

  render2();
  if (r.params.collections && !r.params.c) setTimeout(() => $('#collections', app).scrollIntoView({ block: 'center' }), 50);
  lastCmp = '';
  openCmp(r);
  return {
    noFocus: false,
    update(r2) { if (r2.page !== 'catalog') return false; F = fromQuery(r2); shown = PAGE; render2(); openCmp(r2); if (r2.params.collections && !r2.params.c) $('#collections', app).scrollIntoView({ block: 'center' }); return true; },
    destroy() { document.body.classList.remove('is-table', 'filters-open'); },
  };
}

// сравнение до 4 квартир
export function compareModal(A, ids) {
  const shared = !!ids;
  const L = (ids || cmp.list()).map(n => A.byN[n]).filter(Boolean);
  if (!L.length) { toast(t('cat.cmp_empty')); return; }
  const row = (lbl, f) => `<tr><th scope="row">${lbl}</th>${L.map(x => `<td>${f(x)}</td>`).join('')}</tr>`;
  modal(`<h2 class="h3" style="margin-bottom:16px">${t('cat.cmp_h')}</h2><div class="btns" style="margin:-4px 0 12px"><button class="btn ghost sm" id="cmpShare">${t('cat.share')}</button>${shared ? `<button class="btn ghost sm" id="cmpSave">${t('cat.cmp_save')}</button>` : ''}</div><div class="tscroll"><table class="t cmp-t"><thead><tr><th></th>${L.map(x => `<th scope="col"><a href="${href(aptPath(x))}">${no(x.n)}</a></th>`).join('')}</tr></thead><tbody>
    ${row('3D', x => x.d3 ? `<div class="mini3d" style="width:120px;height:90px"><img src="${x.d3.card}" alt=""></div>` : '')}
    ${row(t('c.price'), x => money(x.p))}${row(t('c.payment'), x => x.p ? '≈ ' + fmt(mortgage(x.p)) + NB + t('c.per_month') : '—')}${row('€/' + m2(), x => x.pm ? fmt(x.pm) : '—')}${row(t('c.area'), x => aptArea(x))}${row(t('c.rooms'), x => x.r)}${row(t('c.levels'), x => x.l)}
    ${row(t('c.building'), x => x.u + ' · ' + t('c.floor_n', { f: x.f }))}${row(t('cat.features'), x => x.ft.map(f => esc(t('ft.' + f))).join(', ') || '—')}${row(t('c.status'), x => `<span class="status ${stCls(x.s)}">${stLabel(x.s)}</span>`)}
    ${row('', x => `<button class="link" data-rm="${x.n}">${t('cat.cmp_rm')}</button>`)}
  </tbody></table></div>`, (box, close) => {
    box.classList.add('wide');
    $('#cmpShare', box).addEventListener('click', () => shareLink(location.href.split('#')[0] + href('apartments?cmp=' + L.map(x => x.n).join(','))));
    const sv = $('#cmpSave', box); if (sv) sv.addEventListener('click', () => { store.set('cmp', L.map(x => x.n).slice(0, 4)); toast(t('cat.cmp_saved')); close(); compareModal(A); });
    $$('[data-rm]', box).forEach(b => b.addEventListener('click', () => { if (shared) { const rest = L.map(x => x.n).filter(n => n !== +b.dataset.rm); close(); if (rest.length) compareModal(A, rest); return; } cmp.toggle(+b.dataset.rm); close(); if (cmp.list().length) compareModal(A); }));
    $$('a', box).forEach(a => a.addEventListener('click', close));
  });
}

// ссылка на сравнение в адресе: ?cmp=1 — своё сравнение, ?cmp=176,98 — подборка из ссылки
let lastCmp = '';
function openCmp(r) {
  const v = r.q.get('cmp') || '';
  if (!v || v === lastCmp) { lastCmp = v; return; }
  lastCmp = v;
  apts().then(A => { if (v === '1') compareModal(A); else compareModal(A, v.split(',').map(Number).filter(n => A.byN[n]).slice(0, 4)); });
}
async function shareLink(url) {
  try { if (navigator.share) { await navigator.share({ url }); return; } await navigator.clipboard.writeText(url); toast(t('apt.copied')); }
  catch (e) { toast(url); }
}
