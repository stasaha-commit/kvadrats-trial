// Контакты (ТЗ гл. 15, макет contacts.html): телефон, WhatsApp, три менеджера с фото, форма записи на показ
// (без отправки: проверка, подтверждение, запись в консоль), офис со схематической картой, часы, вопросы.
import { t, href, esc, $, $$, NB, PHONE, PHONE_HREF, WA, EMAIL, bindForm, S, leadModal } from '../core.js';
import { TEAM, teamCard } from './team.js';
import { officeMap } from './mapsvg.js';

export const cls = 'page-contacts';

// ближайшие дни показов: будни и суббота, начиная с завтрашнего дня
function slots() {
  const out = [], d = new Date();
  const loc = { en: 'en-GB', lv: 'lv-LV', ru: 'ru-RU' }[S.lang];
  while (out.length < 4) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() === 0) continue;
    out.push({ v: d.toISOString().slice(0, 10), l: d.toLocaleDateString(loc, { weekday: 'short' }) + ' ' + d.getDate() + '.' + (d.getMonth() + 1) });
  }
  return out;
}

export async function render(app, r) {
  document.title = t('contacts.title') + ' · Kvadrāts';
  const apt = +r.q.get('apt') || null;
  const ph = PHONE.replace(/ /g, NB);
  const faq = ['q1', 'q2', 'q3', 'q4', 'q5', 'q6'].map((q, i) => `<details${i === 0 ? ' open' : ''}><summary>${t('faq.' + q)}</summary><p>${t('faq.' + q + '_a')}</p></details>`);
  app.innerHTML = `
  <div class="container">
    <div class="c-head">
      <div><div class="kick mk">${t('nav.contacts')}</div><h1 class="h1">${t('contacts.h1')}</h1></div>
      <div>
        <div class="big"><a href="${PHONE_HREF}">${ph}</a></div>
        <div class="muted small" style="margin-top:6px">${EMAIL} · Latgales iela 322, Rīga, LV&#8209;1063 · ${t('contacts.hours_line')}</div>
        <div class="ways"><button class="btn primary" type="button" id="cLead">${t('lead.btn')}</button><a class="btn wa" href="${WA}" target="_blank" rel="noopener">WhatsApp</a><a class="btn ghost" href="${href('contacts?s=visit')}">${t('c.book')}</a><a class="btn ghost" href="${href('contacts?s=office')}">${t('contacts.office_btn')}</a></div>
      </div>
    </div>
    <section class="section tight" id="team" aria-labelledby="teamH">
      <div class="kick mk">${t('contacts.team_k')}</div>
      <h2 class="h2" style="margin:8px 0 var(--sp-6)" id="teamH">${t('contacts.team_h')}</h2>
      <div class="team">${TEAM.map(teamCard).join('')}</div>
    </section>
    <section class="section tight c-grid" id="visit">
      <form class="form sq sq--off" id="cForm">
        <div class="kick">${t('c.book')}</div>
        <h2 class="h2" style="font-size:2rem;margin:8px 0 var(--sp-5)">${t('contacts.form_h')}</h2>
        <div class="row"><label class="field"><span>${t('form.name')} *</span><input name="name" required autocomplete="name" placeholder="${esc(t('form.name_ph'))}"></label><label class="field"><span>${t('form.phone')} *</span><input name="phone" required type="tel" autocomplete="tel" placeholder="+371"></label></div>
        <div class="kick" style="margin-bottom:8px" id="slotsL">${t('contacts.when')}</div>
        <div class="slots" role="group" aria-labelledby="slotsL">${slots().map((s, i) => `<button type="button" class="chip${i === 0 ? ' on' : ''}" data-slot="${s.v}" aria-pressed="${i === 0}">${s.l}</button>`).join('')}<span style="width:100%"></span>${['11:00', '14:00', '17:00'].map((h, i) => `<button type="button" class="chip${i === 1 ? ' on' : ''}" data-slot="${h}" aria-pressed="${i === 1}">${h}</button>`).join('')}</div>
        <label class="field"><span>${t('form.msg')}</span><textarea name="message" placeholder="${esc(t('contacts.msg_ph'))}">${apt ? esc(t('contacts.msg_apt', { n: apt })) : ''}</textarea></label>
        <label class="field"><span>${t('contacts.lang')}</span><select name="language"><option value="en"${S.lang === 'en' ? ' selected' : ''}>English</option><option value="lv"${S.lang === 'lv' ? ' selected' : ''}>Latviešu</option><option value="ru"${S.lang === 'ru' ? ' selected' : ''}>Русский</option></select></label>
        <label class="check" style="margin-bottom:var(--sp-5)"><input type="checkbox" name="consent" required> <span>${t('contacts.consent')}</span></label>
        <div class="btns"><button class="btn primary" type="submit">${t('c.book')}</button><a class="btn wa" href="${WA}" target="_blank" rel="noopener">${t('contacts.wa')}</a></div>
        <div class="ok" role="status"><b style="font-weight:500">${t('form.ok_h')}</b> ${t('contacts.ok')}</div>
      </form>
      <div class="office sq sq--off sq--tl" id="office">
        <div class="kick">${t('contacts.office_k')}</div>
        <h2 class="h2" style="font-size:2rem;margin:8px 0 var(--sp-5)">${t('contacts.office_h')}</h2>
        <div class="map">${officeMap()}<div class="note">${t('contacts.map_note')}</div></div>
        <dl>
          <div><dt>${t('pass.address')}</dt><dd>Latgales iela 322, Rīga, LV&#8209;1063<br>${t('contacts.entrance')}</dd></div>
          <div><dt>${t('contacts.how')}</dt><dd>${t('contacts.how_v')}</dd></div>
          <div><dt>E-mail</dt><dd><a href="mailto:${EMAIL}">${EMAIL}</a></dd></div>
          <div><dt>${t('contacts.seller')}</dt><dd>SIA "M Upes Korpuss", Latgales iela 322, Rīga</dd></div>
        </dl>
        <div class="hours">
          <div><b>10:00–19:00</b>${t('contacts.h1v')}</div>
          <div><b>11:00–16:00</b>${t('contacts.h2v')}</div>
          <div><b>${t('contacts.h3b')}</b>${t('contacts.h3v')}</div>
        </div>
      </div>
    </section>
    <section class="section tight" id="faq" aria-labelledby="faqH">
      <div class="kick mk">${t('contacts.faq_k')}</div>
      <h2 class="h2" style="margin:8px 0 var(--sp-6)" id="faqH">${t('contacts.faq_h')}</h2>
      <div class="faq"><div>${faq.slice(0, 3).join('')}</div><div>${faq.slice(3).join('')}</div></div>
    </section>
  </div>`;
  bindForm($('#cForm', app), { form: 'viewing', loft: apt });
  $('#cLead', app).addEventListener('click', () => leadModal(apt));
  $$('.slots .chip', app).forEach(c => c.addEventListener('click', () => { const on = !c.classList.contains('on'); c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); }));
}
