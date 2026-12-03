// Kvadrāts v2: точка входа. Маршрутизация по hash (#/en/apartments/H/3/176), язык в адресе,
// переключение без перезагрузки; язык и последний раздел запоминаются в localStorage.
import { S, LANGS, loadLang, store, imagesData, setImages, $, t, idle, apts, summary, closeModal } from './core.js';
import { renderShell, headerMode, animate, closeMenu } from './shell.js';

const PAGES = {
  home: () => import('./pages/home.js'),
  catalog: () => import('./pages/catalog.js'),
  buildings: () => import('./pages/buildings.js'),
  floor: () => import('./pages/floor.js'),
  apartment: () => import('./pages/apartment.js'),
  about: () => import('./pages/about.js'),
  location: () => import('./pages/location.js'),
  invest: () => import('./pages/invest.js'),
  contacts: () => import('./pages/contacts.js'),
  documents: () => import('./pages/documents.js'),
  notfound: () => import('./pages/notfound.js'),
};

// разбор адреса: #/<lang>/<путь>?<параметры>
export function parse(hash) {
  const h = (hash || '').replace(/^#\/?/, '');
  const [pathPart, qs] = h.split('?');
  const seg = pathPart.split('/').filter(Boolean);
  let lang = null;
  if (seg.length && LANGS.includes(seg[0])) lang = seg.shift();
  const q = new URLSearchParams(qs || '');
  let page = 'notfound', params = {};
  const [a, b, c, d] = seg;
  if (!a) page = 'home';
  else if (a === 'apartments') {
    if (!b) page = 'catalog';
    else if (/^[ZIHF]$/i.test(b) && !c) { page = 'buildings'; params.u = b.toUpperCase(); }
    else if (/^[ZIHF]$/i.test(b) && /^\d$/.test(c) && !d) { page = 'floor'; params = { u: b.toUpperCase(), f: +c }; }
    else if (/^[ZIHF]$/i.test(b) && /^\d$/.test(c) && /^\d+$/.test(d)) { page = 'apartment'; params = { u: b.toUpperCase(), f: +c, n: +d }; }
  } else if (a === 'buildings' && !b) page = 'buildings';
  else if (a === 'collections') { page = 'catalog'; params.c = b === 'smart' ? 'compact' : (b || ''); params.collections = true; }   // smart: алиас Loft Smart
  else if (['about', 'location', 'invest', 'contacts', 'documents'].includes(a) && !b) page = a;
  return { lang, page, params, q, path: pathPart };
}

let cur = null;        // {page, inst}
let lastView = null;   // путь и параметры без языка: для смены языка на месте
let seq = 0;

async function route() {
  const r = parse(location.hash);
  if (!r.lang) {
    // адрес без языка: язык из памяти (или браузера), страница та же
    let l = store.get('lang', null);
    if (!LANGS.includes(l)) { const nl = (navigator.language || 'en').slice(0, 2); l = LANGS.includes(nl) ? nl : 'en'; }
    let rest = location.hash.replace(/^#\/?/, '');
    if (/^[a-z]{2}(\/|\?|$)/i.test(rest) && !/^(apartments|buildings|collections|about|location|invest|contacts|documents)\b/.test(rest)) rest = '';
    location.replace('#/' + l + (rest ? '/' + rest : ''));
    return;
  }
  const my = ++seq;
  const t0 = performance.now();
  const sameView = lastView != null && lastView === r.path.replace(/^(en|lv|ru)/, '');
  const keepY = window.scrollY;
  const langChanged = r.lang !== S.lang || !S.dict.c;
  if (langChanged) await loadLang(r.lang);
  if (my !== seq) return;
  S.loft = r.page === 'apartment' ? r.params.n : null;   // номер лофта для «Оставить заявку» и WhatsApp в нижней панели
  renderShell();   // переключатель языка ведёт на ту же страницу: ссылки пересобираются на каждом переходе
  closeMenu();
  closeModal();
  const app = $('#app');
  // быстрый путь: та же страница умеет обновиться без перерисовки (этаж → этаж, фильтры каталога)
  if (!langChanged && cur && cur.page === r.page && cur.inst && cur.inst.update && cur.inst.update(r) !== false) {
    done(r, t0, true);
    return;
  }
  const mod = await PAGES[r.page]();
  if (my !== seq) return;
  if (cur && cur.inst && cur.inst.destroy) cur.inst.destroy();
  document.body.className = mod.cls || ('page-' + r.page);
  document.body.classList.remove('sheet-open');
  const inst = (await mod.render(app, r)) || {};
  if (my !== seq) return;
  cur = { page: r.page, inst };
  headerMode(mod.header || 'light', mod.header === 'video' ? $('.hero, .cover', app) : null);
  animate(app);
  // прокрутка: к разделу ?s=… или наверх (кроме обновлений внутри страницы)
  const s = r.q.get('s');
  const target = s && document.getElementById(s);
  if (sameView && langChanged) window.scrollTo(0, keepY);   // смена языка: та же страница, то же место
  else if (target) target.scrollIntoView({ block: 'start' });
  else if (!inst.keepScroll) window.scrollTo(0, 0);
  if (!inst.noFocus) { app.setAttribute('tabindex', '-1'); app.focus({ preventScroll: true }); }
  done(r, t0, false);
}

function done(r, t0, fast) {
  lastView = r.path.replace(/^(en|lv|ru)/, '');
  const ms = Math.round(performance.now() - t0);
  window.KV_LAST_ROUTE_MS = ms;
  console.log('[route]', r.page, r.path, (fast ? 'update ' : 'render ') + ms + ' ms');
  if (r.page !== 'home' && r.page !== 'notfound') {
    store.set('last', { path: location.hash.replace(/^#\/(en|lv|ru)/, ''), title: document.title.split(' · ')[0], lang: S.lang });
  }
}

window.addEventListener('hashchange', route);
// ссылки «пропустить к содержимому»
document.addEventListener('click', e => {
  const a = e.target.closest('#skip');
  if (a) { e.preventDefault(); const m = $('#app'); m.setAttribute('tabindex', '-1'); m.focus(); }
});

(async function boot() {
  try { setImages(await imagesData()); } catch (e) { setImages({}); }
  await route();
  // реестр квартир грузится один раз заранее, в простое
  // на главной реестр не нужен до перехода (бюджет первого экрана); на остальных страницах грузится в простое
  idle(() => { summary().catch(() => {}); if (cur && cur.page !== 'home') apts().catch(() => {}); });
})();
