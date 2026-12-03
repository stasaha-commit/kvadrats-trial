// Документы: список того, что будет опубликовано в чистовой версии; сейчас документы выдаёт офис продаж по запросу.
import { t, href, WA } from '../core.js';

export const cls = 'page-text page-docs';

export async function render(app) {
  document.title = t('docs.title') + ' · Kvadrāts';
  const items = ['d1', 'd2', 'd3', 'd4', 'd5', 'd6'];
  app.innerHTML = `
  <div class="container narrow">
    <div class="text-head">
      <div class="kick">${t('nav.documents')}</div>
      <h1 class="h1">${t('docs.h1')}</h1>
      <p class="lead muted">${t('docs.lead')}</p>
    </div>
    <ul class="docs">${items.map(k => `<li><div><b>${t('docs.' + k)}</b><span class="small muted">${t('docs.' + k + '_n')}</span></div><span class="small muted docs-final">${t(k === 'd1' ? 'docs.online' : 'docs.final')}</span></li>`).join('')}</ul>
    <p class="small muted">${t('docs.seller')}</p>
    <div class="btns"><a class="btn primary" href="${href('contacts?s=visit')}">${t('docs.ask')}</a><a class="btn wa" href="${WA}" target="_blank" rel="noopener">WhatsApp</a><a class="btn ghost" href="${href('contacts?s=faq')}">${t('nav.sub_faq')}</a></div>
  </div>`;
}
