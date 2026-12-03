// Шапка (меню · логотип · язык · контакты · «Лофты»), полноэкранное меню, подвал, нижняя панель телефона,
// появление блоков и параллакс. Перерисовывается при смене языка.
import { t, href, esc, S, LANGS, PHONE, PHONE_HREF, WA, EMAIL, NB, $, $$, REDUCED, store, leadModal } from './core.js';

const PHONE_SVG = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>';
const phoneTxt = PHONE.replace(/ /g, NB);

// путь текущей страницы без языка: для переключателя языка
export function langHref(lang) {
  const h = location.hash.replace(/^#\/(en|lv|ru)/, '');
  return '#/' + lang + h;
}

export function renderShell() {
  const hdr = $('#hdr');
  hdr.innerHTML = `
  <div class="l"><button class="menu-btn" id="menuBtn" aria-controls="menu" aria-expanded="false" aria-label="${esc(t('nav.menu'))}"><i aria-hidden="true"></i><span>${t('nav.menu')}</span></button></div>
  <a class="logo" href="${href('')}" aria-label="${esc(t('nav.home'))}"><img src="assets/img/logo_light_bg.svg" alt="Kvadrāts" id="logoImg" width="140" height="28"></a>
  <div class="r">
    <nav class="lang" aria-label="${esc(t('nav.language'))}">${LANGS.map(l => `<a href="${langHref(l)}" class="${l === S.lang ? 'cur' : ''}" lang="${l}" hreflang="${l}" data-lang="${l}" ${l === S.lang ? 'aria-current="true"' : ''}>${l.toUpperCase()}</a>`).join('')}</nav>
    <button class="lang-m" id="langBtn" aria-label="${esc(t('nav.language_next'))}"><b>${S.lang.toUpperCase()}</b>&nbsp;▾</button>
    <a class="contacts" href="${href('contacts')}">${t('nav.contacts')}</a>
    <a class="phone-m" href="${PHONE_HREF}" aria-label="${esc(t('nav.call') + ' ' + PHONE)}">${PHONE_SVG}</a>
    <a class="btn primary sm" href="${href('apartments')}">${t('nav.lofts')}</a>
  </div>`;

  const last = store.get('last', null);
  const lastH = last && last.path != null ? '#/' + S.lang + last.path : null;
  const cont = lastH && lastH !== location.hash ? `<a class="continue" href="${esc(lastH)}">${t('nav.continue')}${last.lang === S.lang ? ': ' + esc(last.title) : ''}</a>` : '';
  $('#menu').innerHTML = `
  <button class="close" id="menuClose"><i aria-hidden="true"></i><span>${t('nav.close')}</span></button>
  <nav class="mnav" aria-label="${esc(t('nav.menu'))}">
  <ul class="main">
    <li class="first"><a href="${href('buildings')}">${t('nav.choose')}</a></li>
    <li><a href="${href('collections')}">${t('nav.collections')}</a></li>
    <li><a href="${href('invest')}">${t('nav.invest')}</a></li>
    <li><a href="${href('about')}">${t('nav.about')}</a></li>
    <li><a href="${href('contacts')}">${t('nav.contacts')}</a></li>
  </ul>
  ${cont}
  </nav>
  <div class="sub">
    <div class="kick">${t('nav.lofts')}</div>
    <a href="${href('buildings')}">${t('nav.sub_plan')}</a><a href="${href('apartments')}">${t('nav.sub_catalog')}</a><a href="${href('apartments?v=table')}">${t('nav.sub_table')}</a>
    <div class="kick">${t('nav.collections')}</div>
    <a href="${href('collections/river')}">${t('coll.river.name')}</a><a href="${href('collections/garden')}">${t('coll.garden.name')}</a><a href="${href('collections/compact')}">${t('coll.compact.name')}</a><a href="${href('collections/top')}">${t('coll.top.name')}</a>
    <div class="kick">${t('nav.about')}</div>
    <a href="${href('about?s=history')}">${t('nav.sub_history')}</a><a href="${href('about?s=architecture')}">${t('nav.sub_arch')}</a><a href="${href('about?s=quarter')}">${t('nav.sub_quarter')}</a><a href="${href('location')}">${t('nav.sub_location')}</a><a href="${href('documents')}">${t('nav.documents')}</a>
    <div class="kick">${t('nav.contacts')}</div>
    <a href="${href('contacts?s=visit')}">${t('c.book')}</a><a href="${href('contacts?s=team')}">${t('nav.sub_team')}</a><a href="${href('contacts?s=faq')}">${t('nav.sub_faq')}</a><a href="${WA}" target="_blank" rel="noopener">WhatsApp</a>
  </div>
  <div class="foot"><div><b>${phoneTxt}</b> · ${EMAIL} · Latgales iela 322, Rīga</div><div>${t('contacts.hours_line')}</div></div>`;

  $('#ftr').innerHTML = `
  <div class="container">
    <div class="grid">
      <div class="col"><img class="logo" src="assets/img/logo_dark_bg.svg" alt="Kvadrāts" width="180" height="36" loading="lazy"><div>${t('foot.tagline')}<br>Latgales iela 322, Rīga, LV&#8209;1063</div><div style="margin-top:16px"><a class="plain" href="${PHONE_HREF}"><b style="color:#FBFBFB;font-weight:500">${phoneTxt}</b></a> · <a class="plain" href="mailto:${EMAIL}">${EMAIL}</a></div></div>
      <div class="col"><div class="kick">${t('nav.lofts')}</div><a href="${href('buildings')}">${t('nav.choose')}</a><a href="${href('apartments')}">${t('nav.catalog')}</a><a href="${href('collections')}">${t('nav.collections')}</a><a href="${href('invest')}">${t('nav.invest')}</a></div>
      <div class="col"><div class="kick">${t('nav.about')}</div><a href="${href('about?s=history')}">${t('foot.history')}</a><a href="${href('about?s=architecture')}">${t('foot.architecture')}</a><a href="${href('location')}">${t('foot.location')}</a></div>
      <div class="col"><div class="kick">${t('nav.contacts')}</div><a href="${href('contacts')}">${t('foot.office')}</a><a href="${href('contacts?s=visit')}">${t('c.book')}</a><a href="${WA}" target="_blank" rel="noopener">WhatsApp</a><a href="${href('documents')}">${t('foot.documents')}</a></div>
    </div>
    <div class="legal"><div>${t('foot.seller')} · Latgales iela 322, Rīga, LV&#8209;1063 · © 2026 Kvadrāts</div><div>${t('foot.legal')}</div></div>
  </div>`;

  const waText = S.loft ? '?text=' + encodeURIComponent(t('c.wa_apt', { n: S.loft })) : '';
  $('#mbar').innerHTML = `<a class="btn ghost" href="${PHONE_HREF}">${t('c.call')}</a><a class="btn wa" id="mbWa" href="${WA}${waText}" target="_blank" rel="noopener">WhatsApp</a><button class="btn primary" type="button" id="mbLead">${t('lead.btn')}</button>`;
  $('#mbar').setAttribute('aria-label', t('nav.contact_bar'));
  $('#skip').textContent = t('nav.skip');
  bindShell();
}

function setMenu(open) {
  const m = $('#menu'), b = $('#menuBtn');
  m.classList.toggle('open', open); m.setAttribute('aria-hidden', String(!open));
  if (open) m.removeAttribute('inert'); else m.setAttribute('inert', '');
  if (b) b.setAttribute('aria-expanded', String(open));
  document.body.classList.toggle('menu-open', open);
  if (open) { const f = $('#menuClose'); f && f.focus(); } else if (b && m.contains(document.activeElement)) b.focus();
}
export function closeMenu() { if ($('#menu').classList.contains('open')) setMenu(false); }

function bindShell() {
  $('#menuBtn').addEventListener('click', () => setMenu(true));
  $('#menuClose').addEventListener('click', () => setMenu(false));
  $$('#menu a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  // адрес мог измениться без перехода (фильтры, выбранная квартира): ссылка языка считается в момент нажатия
  $$('.hdr .lang a').forEach(a => a.addEventListener('click', () => { a.href = langHref(a.dataset.lang); }));
  // заявка из нижней панели: на странице лофта номер подставляется сам (S.loft)
  $('#mbLead').addEventListener('click', () => leadModal(S.loft));
  $('#langBtn').addEventListener('click', () => {
    const n = LANGS[(LANGS.indexOf(S.lang) + 1) % LANGS.length];
    location.hash = langHref(n).slice(1);
  });
}
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

// шапка поверх видео/обложки: прозрачная, после первого экрана светлая
let heroEl = null;
export function headerMode(mode, hero) {
  const hdr = $('#hdr');
  heroEl = mode === 'video' ? hero : null;
  onScroll();
}
function onScroll() {
  const hdr = $('#hdr'), logo = $('#logoImg');
  const onVideo = heroEl && window.scrollY < heroEl.offsetHeight - 80;
  hdr.classList.toggle('on-video', !!onVideo);
  hdr.classList.toggle('light', !onVideo);
  if (logo) { const src = onVideo ? 'assets/img/logo_dark_bg.svg' : 'assets/img/logo_light_bg.svg'; if (!logo.src.endsWith(src)) logo.src = src; }
}
window.addEventListener('scroll', onScroll, { passive: true });

// ---------- появление блоков и параллакс ----------
let io = null;
const par = new Set();
export function animate(root) {
  if (REDUCED || !('IntersectionObserver' in window)) { $$('.reveal', root).forEach(e => e.classList.add('in')); lazyImgs(root); return; }
  if (!io) io = new IntersectionObserver(es => es.forEach(e => {
    if (e.target.classList.contains('reveal') && e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
  $$('.reveal', root).forEach(e => io.observe(e));
  lazyImgs(root);
  par.clear();
  $$('.parallax', root).forEach(e => par.add(e));
  tick();
}
let lio = null;
function lazyImgs(root) {
  const imgs = $$('img[data-srcset]', root);
  const load = im => { im.srcset = im.dataset.srcset; im.src = im.dataset.src; im.removeAttribute('data-srcset'); };
  if (!('IntersectionObserver' in window)) { imgs.forEach(load); return; }
  if (!lio) lio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { load(e.target); lio.unobserve(e.target); } }), { rootMargin: '300px 0px' });
  imgs.forEach(im => lio.observe(im));
}
let raf = 0;
function tick() {
  raf = 0;
  if (REDUCED) return;
  const vh = window.innerHeight;
  par.forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.bottom < 0 || r.top > vh) return;
    const k = ((r.top + r.height / 2) - vh / 2) / (vh / 2 + r.height / 2); // −1…1
    const im = el.querySelector('img'); if (im) im.style.transform = `translate3d(0,${(k * 6).toFixed(2)}%,0) scale(1.12)`;
  });
}
window.addEventListener('scroll', () => { if (!raf && par.size) raf = requestAnimationFrame(tick); }, { passive: true });
window.addEventListener('resize', () => { if (!raf && par.size) raf = requestAnimationFrame(tick); });
