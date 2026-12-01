// Неизвестный адрес: короткая страница со ссылками (никаких пустых экранов)
import { t, href } from '../core.js';

export const cls = 'page-text';

export async function render(app) {
  document.title = t('nf.title') + ' · Kvadrāts';
  app.innerHTML = `<div class="container narrow text-page"><div class="kick">404</div><h1 class="h1">${t('nf.h1')}</h1><p class="lead muted">${t('nf.p')}</p><div class="btns"><a class="btn primary" href="${href('buildings')}">${t('nav.choose')}</a><a class="btn ghost" href="${href('apartments')}">${t('nav.catalog')}</a><a class="btn ghost" href="${href('')}">${t('nav.home')}</a></div></div>`;
}
