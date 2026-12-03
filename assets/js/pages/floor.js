// План этажа (ТЗ гл. 10, макеты floor.html и floor_z.html). Раскладки: wide (H, I: план на всю ширину,
// панель в потоке под планом) и side (Z, F: план по высоте окна, панель справа 320 px).
// Ярлыки «номер / цена / м²», статусы цветом, информация в фиксированной панели (не за курсором),
// клавиатура (Tab, стрелки, Enter), таблица с липким заголовком и сортировкой, ?sel=N по прямой ссылке.
import { t, tp, href, esc, fmt, money, mortgage, area, aptArea, aptAreaShort, pm, dec, m2, meters, no, apts, floorsData, summary, svgUrl, idle, $, $$, NB, WA, stCls, stLabel, tags, floorPath, aptPath, S, roomsTxt, levelsTxt } from '../core.js';

export const cls = 'page-floor';
const NS = 'http://www.w3.org/2000/svg';
const UNITS = ['Z', 'I', 'H', 'F'];
const LAYOUT = { Z: 'side', F: 'side', H: 'wide', I: 'wide' };
// переключатель «Демо»: показать цвета резерва и продажи на нескольких квартирах (не реальные данные)
const DEMO = { 177: 'R', 182: 'S', 203: 'R', 210: 'S', 79: 'R', 84: 'S', 121: 'S', 255: 'R', 300: 'S', 59: 'S', 66: 'R' };

export async function render(app, r) {
  const [A, FL, SM] = await Promise.all([apts(), floorsData(), summary()]);
  const st = { u: null, f: null, lvl: '1', sel: null, hover: null, demo: false, zoom: 1, sort: { k: 'p', d: 1 }, list: [], t0: 0 };

  app.innerHTML = `
  <div class="container wide">
    <nav class="crumbs" aria-label="${esc(t('c.crumbs'))}"><a href="${href('apartments')}">${t('nav.lofts')}</a><span aria-hidden="true">›</span><a id="crBld" href="${href('buildings')}">${t('c.buildings')}</a><span aria-hidden="true">›</span><b id="crumb"></b></nav>
    <div class="floor-head">
      <div><div class="kick mk">${t('floor.kick')}</div><h1 class="h1" id="title"></h1></div>
      <div class="legend" aria-hidden="true"><span class="f"><i></i>${t('c.st_free')}</span><span class="r"><i></i>${t('c.st_res')}</span><span class="s"><i></i>${t('c.st_sold')}</span><span class="sel"><i></i>${t('c.st_sel')}</span></div>
    </div>
    <div class="selrow">
      <div class="grp"><span class="kick">${t('c.building')}</span><span id="units" role="group" aria-label="${esc(t('c.building'))}"></span></div>
      <div class="grp"><span class="kick">${t('c.floor')}</span><span id="floors" role="group" aria-label="${esc(t('c.floor'))}"></span></div>
      <div class="zoom"><button id="zoomOut" aria-label="${esc(t('floor.zoom_out'))}">−</button><button id="zoomIn" aria-label="${esc(t('floor.zoom_in'))}">+</button></div>
    </div>
    <div class="legend m" aria-hidden="true"><span class="f"><i></i>${t('c.st_free')}</span><span class="r"><i></i>${t('c.st_res')}</span><span class="s"><i></i>${t('c.st_sold')}</span></div>
    <div class="stage" id="stage">
      <div class="plan-wrap sq sq--off">
        <div class="orient"><span class="left"><span class="compass" role="img" aria-label="${esc(t('floor.north'))}"></span><span class="lvl" id="lvl" role="group" aria-label="${esc(t('floor.level_group'))}"><button class="on" data-lvl="1" aria-pressed="true">${t('c.level_n', { l: 1 })}</button><button data-lvl="2" aria-pressed="false">${t('c.level_n', { l: 2 })}</button></span></span><span class="river">${t('floor.river_side')}</span><span id="countLbl"></span></div>
        <div class="plan" id="planBox">
          <div class="scroller" id="scroller">
            <img class="base" id="base" alt="">
            <svg class="ov" id="ov" preserveAspectRatio="none" role="group" aria-label="${esc(t('floor.ov_aria'))}"></svg>
          </div>
        </div>
        <div class="plan-foot"><span>${t('floor.street_side')}</span><span class="scrollhint">${t('floor.scroll_hint')}</span><span class="hint-d kbd-hint">${t('floor.kbd_hint')}</span>${r.q.get('demo') === '1' ? `<label class="demo"><input type="checkbox" id="demo"> <span>${t('floor.demo')}</span></label>` : ''}</div>
      </div>
      <aside class="apt-panel empty" id="panel" aria-live="polite" aria-label="${esc(t('floor.panel_aria'))}">
        <button class="closep" id="closep" aria-label="${esc(t('c.close'))}">×</button>
        <div class="idle">
          <div><div class="kick" id="idleKick"></div><div class="big" id="idleBig"></div><p class="hint-d">${t('floor.hover_hint')}</p></div>
          <div class="stats" id="idleStats"></div>
          <div id="idleAct"></div><div></div>
        </div>
        <div class="data">
          <div class="id"><div class="status free" id="pStatus"></div><div class="no" id="pNo"></div><div class="sub" id="pSub"></div><div class="mini3d"><img id="pMini" alt="" width="1200" height="900"></div></div>
          <div class="pr"><div class="price num" id="pPrice"></div><div class="pm" id="pPm"></div><div class="tags" id="pTags"></div></div>
          <dl><div><dt>${t('c.area')}</dt><dd id="pArea"></dd></div><div><dt>${t('c.rooms')}</dt><dd id="pRooms"></dd></div><div><dt>${t('c.levels')}</dt><dd id="pLvl" class="hide-m"></dd></div><div><dt>${t('c.ceilings')}</dt><dd class="hide-m">${meters(3.2)}</dd></div></dl>
          <div class="acts"><a class="btn primary" id="pOpen"></a><a class="btn ghost" id="pWa" target="_blank" rel="noopener">WhatsApp</a></div>
        </div>
      </aside>
    </div>
    <section class="floor-list" aria-labelledby="onFloorH">
      <div class="head"><h2 class="h2" style="font-size:2rem" id="onFloorH">${t('floor.on_floor')}</h2></div>
      <div class="tscroll"><table class="t" id="list">
        <thead><tr><th data-k="n" scope="col"><button>${t('c.no_col')}</button></th><th scope="col">3D</th><th data-k="r" scope="col"><button>${t('c.rooms')}</button></th><th class="r" data-k="a" scope="col"><button>${t('c.area_col', { m2: m2() })}</button></th><th class="r" data-k="p" scope="col" aria-sort="ascending"><button>${t('c.price_col')}</button></th><th class="r" data-k="pm" scope="col"><button>€/${m2()}</button></th><th data-k="s" scope="col"><button>${t('c.status')}</button></th><th scope="col"><span class="sr">${t('c.open')}</span></th></tr></thead>
        <tbody></tbody>
      </table></div>
    </section>
  </div>`;

  const stage = $('#stage', app), ov = $('#ov', app), base = $('#base', app), sc = $('#scroller', app), planBox = $('#planBox', app), panel = $('#panel', app);
  const status = a => (st.demo && DEMO[a.n]) || a.s;
  const link = a => href(aptPath(a));

  // ---------- выбор корпуса/этажа ----------
  async function show(u, f, sel, lvl) {
    st.t0 = performance.now();
    const key = u + f;
    const F = FL[key];
    if (!F) { location.replace(href('apartments/' + u)); return; }
    const changed = st.u !== u || st.f !== f;
    st.u = u; st.f = f; st.lvl = lvl || (changed ? '1' : st.lvl); if (!F.levels[st.lvl]) st.lvl = '1';
    st.list = A.items.filter(x => x.u === u && x.f === f);
    st.sel = sel && A.byN[sel] && A.byN[sel].u === u && A.byN[sel].f === f ? sel : null;
    const Usum = SM.units[u];
    stage.className = 'stage ' + LAYOUT[u];
    const title = t('floor.title', { u, f });
    $('#title', app).textContent = title;
    $('#crumb', app).textContent = t('floor.crumb', { u, f });
    $('#crBld', app).href = href('apartments/' + u);
    document.title = title + ' · Kvadrāts';
    $('#countLbl', app).textContent = tp('c.lofts_n', st.list.length);
    $('#units', app).innerHTML = UNITS.map(x => { const s = SM.units[x]; return `<a href="${href(floorPath(x, Math.min(f, s.floors)))}" class="${x === u ? 'cur' : ''}" ${x === u ? 'aria-current="true"' : ''} aria-label="${esc(t('c.building') + ' ' + x + ': ' + t('c.avail_of', { a: s.avail, n: s.total }))}">${x}<small>${s.avail}&nbsp;/&nbsp;${s.total}</small></a>`; }).join('');
    let fh = '';
    for (let i = Usum.floors; i >= 1; i--) { const s = Usum.per_floor[i]; fh += `<a href="${href(floorPath(u, i))}" class="${i === f ? 'cur' : ''}${s.avail === 0 ? ' none' : ''}" ${i === f ? 'aria-current="true"' : ''} aria-label="${esc(t('c.floor_cap', { f: i }) + ': ' + t('c.avail_of', { a: s.avail, n: s.total }))}">${i}<small>${s.avail}&nbsp;/&nbsp;${s.total}</small></a>`; }
    $('#floors', app).innerHTML = fh;
    $('#lvl', app).style.display = F.levels['2'] ? '' : 'none';
    $$('#lvl button', app).forEach(b => { const on = b.dataset.lvl === st.lvl; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    idleState();
    if (changed) { st.zoom = 1; planBox.scrollLeft = 0; }
    table();
    await drawLevel();
    if (st.sel) { showApt(A.byN[st.sel]); markSel(); centerSel(); } else clearPanel();
    // соседние этажи и уровни подгружаем заранее: следующее переключение без ожидания сети
    idle(() => { [f, f - 1, f + 1].forEach(i => { const G = FL[u + i]; if (!G) return; (i === f ? Object.values(G.levels) : [G.levels['1']]).forEach(L => L && svgUrl(L.svg).catch(() => {})); }); });
  }

  function idleState() {
    const list = st.list, av = list.filter(x => status(x) === 'A'), pr = av.map(x => x.p).filter(Boolean);
    $('#idleKick', app).textContent = t('floor.idle_kick', { u: st.u, f: st.f });
    $('#idleBig', app).textContent = t('floor.idle_big', { n: tp('c.lofts_n', list.length), a: tp('c.avail_n', av.length) });
    const rooms = [...new Set(list.map(x => x.r))].sort().join(' · ');
    $('#idleStats', app).innerHTML = `<div>${t('c.area')}<b>${dec(Math.min(...list.map(x => x.a)))}–${dec(Math.max(...list.map(x => x.a)))}${NB}${m2()}</b></div><div>${t('c.price_from')}<b>${pr.length ? money(Math.min(...pr)) : '—'}</b></div><div>${t('c.rooms')}<b>${rooms}</b></div><div>${t('ft.rv')}<b>${list.filter(x => x.ft.includes('rv')).length}</b></div>`;
    $('#idleAct', app).innerHTML = av.length ? '' : `<p class="small muted" style="margin:0 0 8px">${t('floor.empty')}</p><a class="btn ghost sm" href="${href('apartments/' + st.u)}">${t('floor.see_building', { u: st.u })}</a>`;
  }

  // ---------- план: размер по окну (Н4, Н5), полигоны и ярлыки ----------
  let vb = [0, 0, 1, 1], drawn = '';
  async function drawLevel() {
    const L = FL[st.u + st.f].levels[st.lvl];
    vb = L.vb.split(' ').map(Number);
    ov.setAttribute('viewBox', L.vb);
    const key = L.svg + S.lang;
    if (drawn !== key) {
      fit();   // место под план по viewBox до загрузки SVG: без сдвига макета (CLS)
      let url;
      try { url = await svgUrl(L.svg); } catch (e) { await new Promise(r => setTimeout(r, 400)); url = await svgUrl(L.svg).catch(() => ''); }   // повтор при сбое сети
      if (base.src !== url) {
        base.src = url;
        try { await base.decode(); } catch (e) { /* */ }
      }
      base.alt = t('floor.plan_alt', { u: st.u, f: st.f, l: st.lvl });
      drawn = key;
    }
    fit();
    const ms = Math.round(performance.now() - st.t0);
    window.KV_FLOOR_MS = ms;
    console.log('[floor] ' + st.u + st.f + ' L' + st.lvl + ' ready ' + ms + ' ms');
  }

  function fit() {
    const ratio = vb[2] / vb[3];
    const W = window.innerWidth, H = window.innerHeight;
    const boxW = planBox.clientWidth;
    let w;
    if (W <= 767) {
      w = LAYOUT[st.u] === 'wide' ? 1340 : boxW;
    } else {
      // верх плана при прокрутке 0: всё, что над ним (шапка, крошки, строка выбора) + подписи сторон
      const top = planBox.getBoundingClientRect().top + window.scrollY;
      const foot = 40;
      let maxH;
      if (W <= 1100) maxH = H * 0.7;
      else if (LAYOUT[st.u] === 'side') maxH = H - top - foot - 8;
      else maxH = H - top - foot - (panel.offsetHeight || 124) - 28;   // панель под планом видна целиком (Н5)
      maxH = Math.max(maxH, 240);
      w = Math.min(boxW, maxH * ratio);
    }
    w = Math.round(w * st.zoom);
    if (!(w > 0) || !st.u) return;   // страница ещё не в документе (смена размера окна во время перехода)
    const h = Math.round(w / ratio);
    base.style.width = w + 'px'; base.style.height = h + 'px';
    sc.style.width = w + 'px'; sc.style.height = h + 'px';
    ov.style.width = w + 'px'; ov.style.height = h + 'px';
    planBox.classList.toggle('zoomed', st.zoom > 1);
    draw(w / vb[2]);
  }

  function bbox(pts) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; pts.split(' ').forEach(p => { const [x, y] = p.split(',').map(Number); if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; }); return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }; }

  function draw(scale) {
    const L = FL[st.u + st.f].levels[st.lvl];
    const fs = Math.round(11.5 / scale);
    let html = '';
    const polys = L.apts.filter(p => A.byN[p.n]).map(p => ({ p, a: A.byN[p.n], b: bbox(p.pts) }));
    polys.sort((x, y) => (x.b.y > y.b.y + y.b.h / 2 ? 1 : x.b.y + x.b.h / 2 < y.b.y ? -1 : 0) || x.b.x - y.b.x);
    for (const { p, a, b } of polys) {
      const s = status(a), c = stCls(s);
      const cx = b.x + b.w / 2, wpx = b.w * scale, hpx = b.h * scale;
      const lines = [`<tspan class="n" x="${cx}">${a.n}</tspan>`];
      if (wpx >= 50 && hpx >= 40) lines.push(`<tspan class="p" x="${cx}" dy="${fs * 1.15}">${a.p ? fmt(a.p) + NB + '€' : '—'}</tspan>`);
      if (wpx >= 84 && hpx >= 60) lines.push(`<tspan class="a" x="${cx}" dy="${fs * 1.15}">${dec(a.ai || a.a, 1)}${NB}${m2()}</tspan>`);   // площадь внутри (v4), один знак (А7)
      const label = `${t('c.loft')} ${a.n}, ${roomsTxt(a.r)}, ${aptArea(a)}, ${money(a.p)}, ${stLabel(s)}`;
      html += `<g><polygon points="${p.pts}" tabindex="0" role="button" aria-label="${esc(label)}" data-n="${a.n}" class="${c === 'free' ? '' : c}${st.sel === a.n ? ' sel' : ''}"/><text font-size="${fs}" class="${c}" aria-hidden="true">${lines.join('')}</text></g>`;
    }
    ov.innerHTML = html;
    placeLabels(polys, fs);
  }

  // ярлык «номер / цена / м²» целиком внутри ячейки (DESIGN.md §5): ищем место внутри полигона,
  // если цена или площадь не помещаются, остаётся только номер
  function placeLabels(polys, fs) {
    const gs = ov.children, pt = ov.createSVGPoint ? ov.createSVGPoint() : null;
    for (let i = 0; i < gs.length; i++) {
      const poly = gs[i].firstChild, text = gs[i].lastChild, b = polys[i].b;
      const inside = (x, y) => { if (!pt || !poly.isPointInFill) return true; pt.x = x; pt.y = y; return poly.isPointInFill(pt); };
      const cx0 = b.x + b.w / 2, cy0 = b.y + b.h / 2, cands = [[cx0, cy0]];
      for (let gx = 1; gx < 10; gx++) for (let gy = 1; gy < 10; gy++) cands.push([b.x + b.w * gx / 10, b.y + b.h * gy / 10]);
      cands.sort((u, v) => Math.hypot(u[0] - cx0, u[1] - cy0) - Math.hypot(v[0] - cx0, v[1] - cy0));
      let spans = Array.from(text.children);
      // ставим блок центром в точку (x, y) и проверяем настоящую рамку текста: все углы внутри заливки ячейки
      const put = (x, y) => {
        spans.forEach(sp => sp.setAttribute('x', x));
        text.setAttribute('y', y - ((spans.length - 1) * fs * 1.15) / 2 + fs * 0.35);
        const bb = text.getBBox(), m = fs * 0.15;
        return inside(bb.x - m, bb.y) && inside(bb.x + bb.width + m, bb.y) && inside(bb.x - m, bb.y + bb.height) && inside(bb.x + bb.width + m, bb.y + bb.height);
      };
      let ok = false;
      for (;;) {
        const W = Math.max(...spans.map(sp => sp.getComputedTextLength()));
        if (W < b.w) { for (const [x, y] of cands) { if (put(x, y)) { ok = true; break; } } }
        if (ok || spans.length === 1) break;
        spans[spans.length - 1].remove(); spans = spans.slice(0, -1);
      }
      if (!ok) put(cx0, cy0);   // только номер: даже если ячейка совсем узкая (данные в панели)
    }
  }

  // ---------- панель ----------
  function showApt(a) {
    panel.classList.remove('empty');
    if (window.innerWidth <= 1100) document.body.classList.add('sheet-open');
    const s = status(a), el = $('#pStatus', app);
    el.textContent = stLabel(s); el.className = 'status ' + stCls(s);
    $('#pNo', app).textContent = no(a.n);
    $('#pSub', app).textContent = t('floor.p_sub', { u: a.u, f: a.f, of: SM.units[a.u].floors, l: levelsTxt(a.l) });
    const mini = $('#pMini', app);
    if (a.d3) { mini.src = a.d3.card; mini.alt = t('apt.alt3d', { n: a.n }); mini.parentNode.style.display = ''; } else mini.parentNode.style.display = 'none';
    $('#pPrice', app).textContent = money(a.p);
    $('#pPm', app).textContent = a.p ? fmt(pm(a)) + NB + '€/' + m2() + ' · ' + t('c.mortgage_from').toLowerCase() + ' ≈ ' + fmt(mortgage(a.p)) + NB + t('c.per_month') : '';
    $('#pArea', app).textContent = aptArea(a);
    $('#pRooms', app).textContent = a.r;
    $('#pLvl', app).textContent = a.l;
    $('#pTags', app).innerHTML = tags(a);
    const o = $('#pOpen', app);
    o.textContent = s === 'S' ? t('floor.sold_similar') : s === 'R' ? t('floor.res_notify') : t('floor.open_apt');
    o.href = link(a);
    $('#pWa', app).href = WA + '?text=' + encodeURIComponent(t('c.wa_apt', { n: a.n }));
    $$('#list tbody tr', app).forEach(tr => tr.classList.toggle('hl', +tr.dataset.n === a.n));
  }
  // телефон: план листается вбок, выбранную по ссылке квартиру показываем в середине
  function centerSel() {
    if (planBox.scrollWidth <= planBox.clientWidth) return;
    const p = $('#ov polygon.sel', app); if (!p) return;
    const r = p.getBoundingClientRect(), b = planBox.getBoundingClientRect();
    planBox.scrollLeft += (r.left + r.width / 2) - (b.left + b.width / 2);
  }
  function clearPanel() {
    panel.classList.add('empty'); document.body.classList.remove('sheet-open');
    $$('#list tr.hl', app).forEach(tr => tr.classList.remove('hl'));
  }
  function markSel() { $$('#ov polygon', app).forEach(p => p.classList.toggle('sel', +p.dataset.n === st.sel)); }
  function select(n, fromPointer) {
    // телефон (ТЗ 2.5): первый тап показывает панель, второй тап по той же квартире открывает её
    if (fromPointer && isTouch && st.sel === n) { location.hash = link(A.byN[n]).slice(1); return; }
    st.sel = st.sel === n ? null : n;
    markSel();
    if (st.sel) showApt(A.byN[st.sel]); else clearPanel();
    // состояние в адресе без нового шага истории и без перерисовки
    const h = href(floorPath(st.u, st.f)) + (st.sel ? '?sel=' + st.sel : '');
    history.replaceState(null, '', h);
  }

  // стрелки по геометрии плана: ближайшая квартира в направлении стрелки (по центрам, конус ±60°)
  const DIRS = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] };
  function ctr(el) { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
  function nearest(from, all, d) {
    const c0 = ctr(from); let best = null, bs = Infinity;
    for (const el of all) {
      if (el === from) continue;
      const c = ctr(el), dx = c[0] - c0[0], dy = c[1] - c0[1], along = dx * d[0] + dy * d[1];
      if (along <= 0) continue;
      const across = Math.abs(dx * d[1] - dy * d[0]);
      if (across > along * 1.73) continue;
      const score = along + across * 2;
      if (score < bs) { bs = score; best = el; }
    }
    return best;
  }

  // ---------- события плана ----------
  const isTouch = matchMedia('(hover: none)').matches;
  ov.addEventListener('mouseover', e => { const p = e.target.closest('polygon'); if (p && !isTouch) showApt(A.byN[+p.dataset.n]); });
  ov.addEventListener('mouseout', e => { const p = e.target.closest('polygon'); if (p && !isTouch && !e.relatedTarget?.closest?.('polygon')) { if (st.sel) showApt(A.byN[st.sel]); else clearPanel(); } });
  ov.addEventListener('focusin', e => { const p = e.target.closest('polygon'); if (p) showApt(A.byN[+p.dataset.n]); });
  ov.addEventListener('focusout', e => { if (!ov.contains(e.relatedTarget)) { if (st.sel) showApt(A.byN[st.sel]); else clearPanel(); } });
  ov.addEventListener('click', e => { const p = e.target.closest('polygon'); if (p) select(+p.dataset.n, true); });
  ov.addEventListener('dblclick', e => { const p = e.target.closest('polygon'); if (p) location.hash = link(A.byN[+p.dataset.n]).slice(1); });
  ov.addEventListener('keydown', e => {
    const p = e.target.closest('polygon'); if (!p) return;
    const all = $$('#ov polygon', app), i = all.indexOf(p);
    if (e.key === 'Enter') { e.preventDefault(); location.hash = link(A.byN[+p.dataset.n]).slice(1); }
    else if (e.key === ' ') { e.preventDefault(); select(+p.dataset.n); }
    else if (DIRS[e.key]) { e.preventDefault(); const nx = nearest(p, all, DIRS[e.key]); if (nx) nx.focus(); }
    else if (e.key === 'Escape') { st.sel = null; markSel(); clearPanel(); }
  });
  $('#closep', app).addEventListener('click', () => { st.sel = null; markSel(); clearPanel(); history.replaceState(null, '', href(floorPath(st.u, st.f))); });
  $$('#lvl button', app).forEach(b => b.addEventListener('click', async () => {
    st.lvl = b.dataset.lvl; st.t0 = performance.now();
    $$('#lvl button', app).forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
    await drawLevel();
  }));
  function demoToggle(q) {
    const foot = $('.plan-foot', app), has = $('#demo', app);
    if (q.get('demo') === '1' && !has) {
      foot.insertAdjacentHTML('beforeend', `<label class="demo"><input type="checkbox" id="demo"> <span>${t('floor.demo')}</span></label>`);
      $('#demo', app).addEventListener('change', e => { st.demo = e.target.checked; fit(); table(); idleState(); if (st.sel) showApt(A.byN[st.sel]); });
    } else if (q.get('demo') !== '1' && has) { has.closest('label').remove(); if (st.demo) { st.demo = false; fit(); table(); idleState(); } }
  }
  const demoEl = $('#demo', app); if (demoEl) demoEl.addEventListener('change', e => { st.demo = e.target.checked; fit(); table(); idleState(); if (st.sel) showApt(A.byN[st.sel]); });
  $('#zoomIn', app).addEventListener('click', () => { st.zoom = Math.min(3, st.zoom + 0.5); fit(); });
  $('#zoomOut', app).addEventListener('click', () => { st.zoom = Math.max(1, st.zoom - 0.5); fit(); });
  let rt = 0; const onResize = () => { clearTimeout(rt); rt = setTimeout(fit, 80); };
  window.addEventListener('resize', onResize);

  // ---------- таблица ----------
  function table() {
    const k = st.sort.k, d = st.sort.d;
    const val = x => k === 'pm' ? pm(x) : k === 's' ? status(x) : x[k];
    const rows = st.list.slice().sort((a, b) => { const va = val(a), vb2 = val(b); if (va == null) return 1; if (vb2 == null) return -1; return (va > vb2 ? 1 : va < vb2 ? -1 : 0) * d || a.n - b.n; });
    $('#list tbody', app).innerHTML = rows.map(a => {
      const s = status(a);
      return `<tr data-n="${a.n}" class="${s !== 'A' ? 'res' : ''}"><td class="n"><b>${a.n}</b></td><td>${a.d3 ? `<div class="mini3d"><img src="${a.d3.card}" alt="" loading="lazy" width="72" height="54"></div>` : ''}</td><td>${a.r}</td><td class="r">${aptAreaShort(a)}</td><td class="r">${a.p ? fmt(a.p) : '—'}</td><td class="r">${a.p ? fmt(pm(a)) : '—'}</td><td><span class="status ${stCls(s)}">${stLabel(s)}</span></td><td class="r"><a class="link" href="${link(a)}">${t('c.open')}<span class="sr"> ${no(a.n)}</span></a></td></tr>`;
    }).join('');
    $$('#list th[data-k]', app).forEach(th => { const on = th.dataset.k === k; th.classList.toggle('sorted', on); th.classList.toggle('desc', on && d < 0); if (on) th.setAttribute('aria-sort', d > 0 ? 'ascending' : 'descending'); else th.removeAttribute('aria-sort'); });
    if (st.sel) $$('#list tbody tr', app).forEach(tr => tr.classList.toggle('hl', +tr.dataset.n === st.sel));
  }
  const tb = $('#list tbody', app);
  tb.addEventListener('mouseover', e => { const tr = e.target.closest('tr'); if (tr && !isTouch) showApt(A.byN[+tr.dataset.n]); });
  tb.addEventListener('mouseleave', () => { if (st.sel) showApt(A.byN[st.sel]); else clearPanel(); });
  tb.addEventListener('click', e => { const tr = e.target.closest('tr'); if (tr && !e.target.closest('a')) location.hash = link(A.byN[+tr.dataset.n]).slice(1); });
  $$('#list th[data-k] button', app).forEach(b => b.addEventListener('click', () => { const k = b.parentNode.dataset.k; st.sort = { k, d: st.sort.k === k ? -st.sort.d : 1 }; table(); }));

  await show(r.params.u, r.params.f, +r.q.get('sel') || null, r.q.get('l'));
  return {
    noFocus: true,
    update(r2) {
      if (r2.page !== 'floor') return false;
      demoToggle(r2.q);
      const s = +r2.q.get('sel') || null;
      if (r2.params.u === st.u && r2.params.f === st.f && s === st.sel) return true;
      show(r2.params.u, r2.params.f, s);
      return true;
    },
    destroy() { window.removeEventListener('resize', onResize); document.body.classList.remove('sheet-open'); },
  };
}
