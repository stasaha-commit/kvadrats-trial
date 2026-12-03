// Расположение: схематическая карта (без внешних карт) и список точек по категориям с расстоянием по прямой
// (Sources/site sources/Data/map_points.json → data/map.json). Честные минуты: трамвай, машина.
import { t, href, esc, fmt, dec, mapData, $, NB, S, img } from '../core.js';
import { locMap } from './mapsvg.js';
import { centerMap } from './home.js';

export const cls = 'page-text page-loc';
const CATS = [['park', 'river'], ['tram', 'transport'], ['bus', 'transport'], ['train', 'transport'], ['plane', 'transport'], ['other', 'city'], ['store', 'shops'], ['clinic', 'health'], ['kindergarten', 'kids'], ['school', 'kids'], ['gym', 'sport'], ['tennis', 'sport']];
const GROUPS = ['river', 'transport', 'shops', 'kids', 'health', 'sport', 'city'];

export async function render(app) {
  document.title = t('loc.title') + ' · Kvadrāts';
  const m = await mapData();
  const L = S.lang;
  const dist = v => v >= 1000 ? dec((v / 1000).toFixed(1)) + NB + (L === 'ru' ? 'км' : 'km') : fmt(Math.max(10, Math.round(v / 10) * 10)) + NB + (L === 'ru' ? 'м' : 'm');
  const groupOf = c => (CATS.find(x => x[0] === c) || [0, 'city'])[1];
  const pts = m.points.filter(p => p.cat !== 'home');
  const groups = GROUPS.map(g => {
    const items = pts.filter(p => groupOf(p.cat) === g).sort((a, b) => a.d - b.d);
    if (!items.length) return '';
    return `<section class="loc-group reveal" aria-labelledby="lg-${g}"><h2 class="kick" id="lg-${g}">${t('loc.g_' + g)}</h2><ul>${items.map(p => `<li><span>${esc(p.t[L] || p.t.en)}</span><b>${dist(p.d)}</b></li>`).join('')}</ul></section>`;
  }).join('');
  app.innerHTML = `
  <div class="container">
    <div class="text-head">
      <div class="kick mk">${t('nav.sub_location')}</div>
      <h1 class="h1">${t('loc.h')}</h1>
      <p class="lead muted">${t('loc.lead')}</p>
    </div>
    <div class="loc-grid">
      <div>
        <div class="map sq sq--off"><div class="map-sc">${locMap()}</div><div class="map-hint">${t('loc.map_hint')}</div><div class="note">${t('loc.map_note')}</div></div>
        <div class="loc-facts">
          <div><b>${t('loc.k1_b')}</b>${t('loc.k1')}</div>
          <div><b>${t('loc.k2_b')}</b>${t('loc.k2')}</div>
          <div><b>${t('loc.k3_b')}</b>${t('loc.k3')}</div>
        </div>
        <div class="fig loc-photo">${img('riverside_path', t('home.g5'), { sizes: '(max-width:1100px) 100vw, 60vw' })}<div class="cap"><div class="kick photo">${t('home.photo')} · 02.2026</div>${t('home.g5')}</div></div>
      </div>
      <div class="loc-list">
        <p class="small muted" style="margin-top:0">${t('loc.list_note')}</p>
        ${groups}
      </div>
    </div>
    <div class="cta-row"><a class="btn primary" href="${href('buildings')}">${t('c.choose_plan')}</a><a class="btn ghost" href="${href('contacts?s=office')}">${t('loc.office')}</a></div>
  </div>`;
  centerMap(app);
}
