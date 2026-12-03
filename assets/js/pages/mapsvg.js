// Схематические карты (нарисованы дизайнером вручную по координатам map_points.json; расстояния по прямой, округлены до 10 м).
// Интерактивная карта появится в чистовой версии (внешние карты в пробной версии не подключаем).
import { t, S, NB } from '../core.js';

const m = v => v + NB + (S.lang === 'ru' ? 'м' : 'm');

// v4: маршруты от квартала (пунктир) к школе № 51, детским садам № 193 и № 196, Maxima, Rimi в ТЦ «Dole»,
// остановке «Rasas iela» и променаду. Новые точки (OpenStreetMap, 03.12.2026) поставлены по смещению от квартала;
// схема не в масштабе, расстояния по прямой из data/map.json, округлены до 10 м.
const HOME = [400, 330];
const ROUTES = [
  // [ключ подписи, x, y, расстояние м, подпись: x, y, anchor]
  ['m_school', 131, 98, 710, 139, 92, 'start'],
  ['m_kinder', 224, 200, 440, 216, 192, 'end'],
  ['m_kinder196', 282, 246, 300, 274, 262, 'end'],
  ['m_maxima', 376, 240, 200, 368, 236, 'end'],
  ['m_dole', 424, 207, 250, 432, 203, 'start'],
  ['m_rasas', 620, 271, 330, 600, 330, 'start'],   // на Latgales iela к востоку от квартала (OSM: 332 м на ВЮВ)
  ['m_prom', 370, 362, 90, 362, 380, 'end'],
];

export function locMap() {
  const routes = ROUTES.map(r => `<path d="M${HOME[0]},${HOME[1]} L${r[1]},${r[2]}" stroke="#E06C5F" stroke-width="1.5" stroke-dasharray="4 5" fill="none" opacity=".85"/>`).join('');
  const pts = ROUTES.map(r => `<circle cx="${r[1]}" cy="${r[2]}" r="4.5" fill="${r[0] === 'm_prom' ? '#4E6573' : '#2D2926'}"/><text x="${r[4]}" y="${r[5]}" text-anchor="${r[6]}">${t('loc.' + r[0])} · ${m(r[3])}</text>`).join('');
  return `<svg viewBox="0 0 800 560" role="img" aria-label="${t('loc.map_aria')}">
  <rect width="800" height="560" fill="#EDEBE8"/>
  <path d="M-20,120 C140,160 230,300 330,420 S520,600 560,620 L-20,620 Z" fill="#D5DEE4"/>
  <text x="90" y="420" font-family="Manrope,Arial" font-size="13" font-weight="600" letter-spacing="2" fill="#4E6573" transform="rotate(40 90 420)">DAUGAVA</text>
  <path d="M-20,60 L820,340" stroke="#FBFBFB" stroke-width="18" fill="none"/><path d="M-20,60 L820,340" stroke="#D9D5D0" stroke-width="2" fill="none"/>
  <text x="680" y="286" font-family="Manrope,Arial" font-size="12" fill="#6E6A66" transform="rotate(19 680 286)">Latgales iela</text>
  <path d="M-20,90 L820,370" stroke="#B9B4AE" stroke-width="2" stroke-dasharray="6 6" fill="none"/>
  <path d="M300,-20 L480,560" stroke="#FBFBFB" stroke-width="8" fill="none"/>
  ${routes}
  <g font-family="Manrope,Arial" font-size="12.5" fill="#3F3B38">
    <circle cx="344" cy="174" r="4" fill="#8A8580"/><text x="352" y="170" fill="#6E6A66">${t('loc.m_tram')} · ${m(330)}</text>
    <circle cx="600" cy="419" r="4" fill="#8A8580"/><text x="608" y="432" fill="#6E6A66">${t('loc.m_park')}</text>
    <circle cx="510" cy="528" r="4" fill="#4E6573"/><text x="520" y="520" fill="#6E6A66">${t('loc.m_beach')} · ${m(710)}</text>
    ${pts}
  </g>
  <g transform="translate(400,330)"><rect x="-24" y="-24" width="48" height="48" fill="#E06C5F" transform="rotate(19)"/><text x="0" y="5" text-anchor="middle" font-family="Manrope,Arial" font-size="12" font-weight="700" fill="#fff">K</text><text x="30" y="40" text-anchor="start" font-family="Manrope,Arial" font-size="13" font-weight="600" fill="#2D2926">KVADRĀTS · Latgales iela 322</text></g>
</svg>`;
}

export function officeMap() {
  return `<svg viewBox="0 0 800 460" role="img" aria-label="${t('contacts.map_aria')}">
  <rect width="800" height="460" fill="#EDEBE8"/>
  <path d="M-20,60 C140,120 230,260 330,380 S520,520 560,520 L-20,520 Z" fill="#D5DEE4"/>
  <text x="70" y="330" font-family="Manrope,Arial" font-size="13" font-weight="600" letter-spacing="2" fill="#4E6573" transform="rotate(42 70 330)">DAUGAVA</text>
  <path d="M-20,40 L820,300" stroke="#FBFBFB" stroke-width="18" fill="none"/><path d="M-20,40 L820,300" stroke="#D9D5D0" stroke-width="2" fill="none"/>
  <text x="560" y="200" font-family="Manrope,Arial" font-size="12" fill="#6E6A66" transform="rotate(18 560 200)">Latgales iela</text>
  <path d="M-20,70 L820,330" stroke="#B9B4AE" stroke-width="2" stroke-dasharray="6 6" fill="none"/>
  <g font-family="Manrope,Arial" font-size="12" fill="#575451"><circle cx="344" cy="134" r="4" fill="#8A8580"/><text x="352" y="130">${t('contacts.m_tram')}</text><circle cx="424" cy="167" r="4" fill="#8A8580"/><text x="432" y="163">${t('contacts.m_dole')}</text></g>
  <g transform="translate(400,290)"><rect x="-26" y="-26" width="52" height="52" fill="#E06C5F" transform="rotate(18)"/><text x="0" y="5" text-anchor="middle" font-family="Manrope,Arial" font-size="12" font-weight="700" fill="#fff">K</text><text x="0" y="-40" text-anchor="middle" font-family="Manrope,Arial" font-size="13" font-weight="600" fill="#2D2926">${t('contacts.m_office')}</text></g>
</svg>`;
}
