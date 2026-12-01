// О проекте (ТЗ гл. 14, макет about.html): история фабрики 1924, архитектор Бокслафс, архитектура и реставрация,
// ход стройки с датами, территория и сервисы. Раздела о застройщике нет (решение владельца).
import { t, href, esc, img, summary, money, $, $$, S } from '../core.js';

export const cls = 'page-about';
export const header = 'video';

export async function render(app) {
  const SM = await summary();
  const f = SM.totals.feat;
  document.title = t('about.title') + ' · Kvadrāts';
  const tl = ['1924', '1925', '1986', '1999', '2027'].map(y => `<div><b>${y}</b>${t('about.tl_' + y)}</div>`).join('');
  const quarter = ['courtyard', 'river', 'parking', 'storage', 'office'].map(k => `<li><b>${t('about.q_' + k)}</b><span>${t('about.q_' + k + '_v', { pg: f.pg })}</span></li>`).join('');
  app.innerHTML = `
  <section class="cover">
    ${img('archive_factory_1930s', t('about.cover_alt'), { eager: true, sizes: '100vw' })}
    <div class="year" aria-hidden="true">1924</div>
    <div class="in container"><div class="kick photo"><span class="d-only">${t('about.kick')}</span><span class="m-only">${t('nav.about')}</span></div><h1 class="display">${t('about.h1')}</h1><p class="lead">${t('about.lead', { n: SM.totals.total })}</p></div>
  </section>
  <nav class="subnav" aria-label="${esc(t('about.sections'))}"><span class="more" aria-hidden="true">›</span><div class="container in">
    ${['history', 'bockslaff', 'architecture', 'construction', 'quarter'].map(s => `<a href="${href('about?s=' + s)}" data-s="${s}">${t('about.nav_' + s)}</a>`).join('')}<a href="${href('location')}">${t('nav.sub_location')}</a>
  </div></nav>

  <section class="section" id="history">
    <div class="container story">
      <div class="txt reveal">
        <div class="kick">${t('about.hist_k')}</div>
        <h2 class="h2">${t('about.hist_h')}</h2>
        <p>${t('about.hist_p1')}</p>
        <p>${t('about.hist_p2')}</p>
        <p>${t('about.hist_p3')}</p>
        <p class="small" style="color:var(--text-2)">${t('about.hist_src')}</p>
        <div class="arch-card" id="bockslaff">${img('bockslaff', t('about.bock_alt'), { sizes: '120px' })}<div><div class="kick">${t('about.bock_k')}</div><h3 class="h3">${t('about.bock_h')}</h3><p>${t('about.bock_p')}</p></div></div>
      </div>
      <div class="imgs">
        <div class="fig parallax">${img('archive_factory_1930s', t('about.arch1_alt'), { sizes: '(max-width:1100px) 100vw, 50vw' })}<div class="cap"><div class="kick photo">${t('home.y1930s')}</div>${t('about.arch1')}</div></div>
        <div class="row2"><div class="timeline reveal">${tl}</div>
        <div class="fig tall parallax">${img('archive_poster_1924', t('about.poster_alt'), { sizes: '(max-width:767px) 100vw, 25vw' })}<div class="cap"><div class="kick photo">1924</div>${t('about.poster')}</div></div></div>
      </div>
    </div>
  </section>

  <section class="section" style="padding-top:0" id="architecture">
    <div class="container">
      <div class="kick reveal">${t('about.nav_architecture')}</div>
      <h2 class="h2 reveal" style="margin:8px 0 var(--sp-6)">${t('about.arch_h')}</h2>
      <div class="arch">
        <div class="fig wide parallax">${img('drone_tower_front', t('about.tower_alt'), { sizes: '100vw' })}<h3 class="display">${t('about.tower')}</h3></div>
        <div class="fig">${img('old_corpus_renovated', t('about.a1_alt'), { sizes: '(max-width:767px) 100vw, 33vw' })}<div class="cap"><div class="kick photo">11.2025</div>${t('about.a1')}</div></div>
        <div class="fig">${img('old_corpus_entrance', t('about.a2_alt'), { sizes: '(max-width:767px) 100vw, 33vw' })}<div class="cap"><div class="kick photo">12.2025</div>${t('about.a2')}</div></div>
        <div class="fig">${img('facade_detail', t('about.a3_alt'), { sizes: '(max-width:767px) 100vw, 33vw' })}<div class="cap"><div class="kick photo">${t('home.render')}</div>${t('about.a3')}</div></div>
      </div>
      <div class="mats reveal">
        <div><b>${t('about.m1_h')}</b>${t('about.m1')}</div>
        <div><b>${t('about.m2_h')}</b>${t('about.m2', { l2: SM.totals.levels2 })}</div>
        <div><b>${t('about.m3_h')}</b>${t('about.m3', { fw: f.fw, lg: f.lg, pb: f.pb })}</div>
        <div><b>${t('about.m4_h')}</b>${t('about.m4')}</div>
      </div>
    </div>
  </section>

  <section class="section" style="padding-top:0" id="construction">
    <div class="container">
      <div class="kick reveal">${t('about.prog_k')}</div>
      <h2 class="h2 reveal" style="margin:8px 0 var(--sp-6)">${t('about.prog_h')}</h2>
      <div class="progress">
        <div class="fig">${img('drone_courtyard_scaffold', t('about.p1'), { sizes: '(max-width:767px) 100vw, 33vw' })}<div class="cap"><div class="kick photo">${t('home.drone')} · 2025</div>${t('about.p1')}</div></div>
        <div class="fig">${img('facade_braced', t('about.p2'), { sizes: '(max-width:767px) 100vw, 33vw' })}<div class="cap"><div class="kick photo">12.01.2026</div>${t('about.p2')}</div></div>
        <div class="fig">${img('river_corpus_long', t('about.p3'), { sizes: '(max-width:767px) 100vw, 33vw' })}<div class="cap"><div class="kick photo">05.12.2025</div>${t('about.p3')}</div></div>
      </div>
      <p class="small" style="color:var(--text-2);margin-top:var(--sp-4)">${t('about.prog_note')}</p>
    </div>
  </section>

  <section class="section" style="padding-top:0" id="quarter">
    <div class="container infra">
      <div class="fig parallax" style="height:560px">${img('courtyard_garden', t('about.q_alt'), { sizes: '(max-width:1100px) 100vw, 50vw' })}<div class="cap"><div class="kick photo">${t('home.render')}</div>${t('about.q_cap')}</div></div>
      <div class="reveal">
        <div class="kick">${t('about.nav_quarter')}</div>
        <h2 class="h2" style="margin:8px 0 var(--sp-3)">${t('about.q_h')}</h2>
        <p class="muted">${t('about.q_p')}</p>
        <ul>${quarter}</ul>
        <a class="link" href="${href('location')}" style="margin-top:var(--sp-5)">${t('home.loc_l')}</a>
      </div>
    </div>
  </section>

  <section class="section" style="padding-top:0">
    <div class="container cta reveal">
      <div><div class="kick" style="color:var(--text-on-dark-2)">${t('about.cta_k')}</div><h2 class="h2" style="margin:8px 0 8px">${t('about.cta_h')}</h2><p style="color:var(--text-on-dark-2);margin:0">${t('about.cta_p', { a: SM.totals.avail, p: money(SM.totals.min_price) })}</p></div>
      <div class="btns"><a class="btn primary" href="${href('buildings')}">${t('c.choose_plan')}</a><a class="btn ghost" href="${href('apartments')}">${t('nav.catalog')}</a></div>
    </div>
  </section>`;
  // подразделы: плавная прокрутка без смены страницы
  $$('.subnav a[data-s]', app).forEach(a => a.addEventListener('click', e => {
    e.preventDefault(); const el = document.getElementById(a.dataset.s);
    history.replaceState(null, '', a.getAttribute('href'));
    if (el) el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }));
}
