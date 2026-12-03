// Менеджеры (вымышленные имена, стоковые фото, см. CREDITS.md). Роль и описание в словаре team.<id>.
import { t, img, PHONE_HREF, WA } from '../core.js';

export const TEAM = [
  { id: 'liga', name: 'Līga Ozola', img: 'team_1', langs: ['LV', 'RU', 'EN'] },
  { id: 'martins', name: 'Mārtiņš Kalniņš', img: 'team_2', langs: ['LV', 'EN'] },
  { id: 'anna', name: 'Anna Bērziņa', img: 'team_3', langs: ['RU', 'EN', 'FR'] },
];

export function teamCard(m) {
  return `<div class="mgr sq sq--off">${img(m.img, m.name, { sizes: '(max-width:767px) 96px, 33vw' })}<div class="in"><div class="kick">${t('team.' + m.id + '.role')}</div><h3 class="name">${m.name}</h3><div class="role">${t('team.' + m.id + '.focus')}</div><div class="langs">${m.langs.map(l => `<span class="tag">${l}</span>`).join('')}</div><div class="acts"><a class="btn ghost sm" href="${PHONE_HREF}">${t('c.call')}</a><a class="btn wa sm" href="${WA}?text=${encodeURIComponent(t('team.hello', { name: m.name.split(' ')[0] }))}" target="_blank" rel="noopener">WhatsApp</a></div></div></div>`;
}
