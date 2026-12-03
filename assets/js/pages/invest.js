// Инвесторам (ТЗ гл. 13, кратко): цена входа из реестра, дистанционная покупка в 4 шага, прозрачная формула доходности.
// Доходность не выдумываем: ставку аренды и расходы вводит посетитель сам, по умолчанию «расчёт по запросу».
import { collVars, t, href, esc, fmt, money, dec, m2, apts, summary, $, $$, NB, WA, aptPath, no, area } from '../core.js';

export const cls = 'page-text page-invest';

export async function render(app) {
  const [A, SM] = await Promise.all([apts(), summary()]);
  const T0 = SM.totals;
  document.title = t('inv.title') + ' · Kvadrāts';
  const compact = A.items.filter(x => x.s === 'A' && x.p && x.c.includes('compact')).sort((a, b) => a.p - b.p).slice(0, 12);
  app.innerHTML = `
  <div class="container">
    <div class="text-head">
      <div class="kick mk">${t('nav.invest')}</div>
      <h1 class="h1">${t('inv.h1', { p: money(T0.min_price), pm: fmt(T0.min_pm) + NB + '€/' + m2() })}</h1>
      <p class="lead muted">${t('inv.lead')}</p>
    </div>
    <div class="inv-grid">
      <section class="panel calcbox sq sq--off" aria-labelledby="calcH">
        <h2 class="h3" id="calcH">${t('inv.calc_h')}</h2>
        <p class="small muted">${t('inv.calc_p')}</p>
        <label class="field"><span>${t('inv.apt')}</span><select id="iApt">${compact.map(x => `<option value="${x.n}">${no(x.n)} · ${area(x.ai || x.a)} · ${money(x.p)}</option>`).join('')}</select></label>
        <div class="row3">
          <label class="field"><span>${t('inv.furn')}, €</span><input id="iFurn" type="number" inputmode="numeric" min="0" step="500" placeholder="0"></label>
          <label class="field"><span>${t('inv.rent')}, €</span><input id="iRent" type="number" inputmode="numeric" min="0" step="10" placeholder="${esc(t('inv.rent_ph'))}"></label>
          <label class="field"><span>${t('inv.months')}</span><input id="iMon" type="number" min="1" max="12" value="11"></label>
          <label class="field"><span>${t('inv.costs')}, €</span><input id="iCost" type="number" inputmode="numeric" min="0" step="50" placeholder="0"></label>
        </div>
        <div class="inv-res" aria-live="polite"><div class="price num" id="iRes">—</div><small id="iResS">${t('inv.res_empty')}</small></div>
        <details class="formula"><summary>${t('inv.how')}</summary><p>${t('inv.formula')}</p></details>
        <div class="btns"><a class="btn primary" href="${WA}?text=${encodeURIComponent(t('inv.wa'))}" target="_blank" rel="noopener">${t('inv.ask')}</a><a class="btn ghost" href="${href('collections/compact')}">${t('inv.compact')}</a></div>
      </section>
      <div>
        <section class="inv-steps" aria-labelledby="stepsH">
          <h2 class="h3" id="stepsH">${t('inv.how_h')}</h2>
          <ol>${[1, 2, 3, 4].map(i => `<li><b>${t('inv.s' + i + '_h')}</b>${t('inv.s' + i)}</li>`).join('')}</ol>
        </section>
        <section class="inv-why" aria-labelledby="whyH">
          <h2 class="h3" id="whyH">${t('inv.why_h')}</h2>
          <ul>${[1, 2, 3, 4].map(i => `<li>${t('inv.w' + i, Object.assign({ n: T0.total, rv: T0.feat.rv }, collVars(SM.collections.compact)))}</li>`).join('')}</ul>
          <p class="small muted">${t('inv.honest')}</p>
        </section>
      </div>
    </div>
  </div>`;
  const by = n => A.byN[n];
  function calc() {
    const x = by(+$('#iApt', app).value), furn = +$('#iFurn', app).value || 0, rent = +$('#iRent', app).value || 0, mon = Math.min(12, Math.max(1, +$('#iMon', app).value || 0)), cost = +$('#iCost', app).value || 0;
    if (!rent || !x) { $('#iRes', app).textContent = '—'; $('#iResS', app).textContent = t('inv.res_empty'); return; }
    const net = rent * mon - cost, y = net / (x.p + furn) * 100;
    $('#iRes', app).textContent = '≈ ' + dec(y.toFixed(1)) + NB + '%';
    const cons = (rent * 0.9 * Math.max(1, mon - 1) - cost) / (x.p + furn) * 100;
    $('#iResS', app).textContent = t('inv.res', { net: fmt(net) + NB + '€', cons: dec(cons.toFixed(1)) + NB + '%' });
  }
  $$('#iApt, #iFurn, #iRent, #iMon, #iCost', app).forEach(i => i.addEventListener('input', calc));
}
