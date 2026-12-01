// Схематические карты (нарисованы дизайнером вручную по координатам map_points.json; расстояния по прямой, округлены до 10 м).
// Интерактивная карта появится в чистовой версии (внешние карты в пробной версии не подключаем).
import { t, S, NB } from '../core.js';

const m = v => v + NB + (S.lang === 'ru' ? 'м' : 'm');

export function locMap() {
  return `<svg viewBox="0 0 800 560" role="img" aria-label="${t('loc.map_aria')}">
  <rect width="800" height="560" fill="#EDEBE8"/>
  <path d="M-20,120 C140,160 230,300 330,420 S520,600 560,620 L-20,620 Z" fill="#D5DEE4"/>
  <text x="90" y="420" font-family="Manrope,Arial" font-size="13" font-weight="600" letter-spacing="2" fill="#4E6573" transform="rotate(40 90 420)">DAUGAVA</text>
  <path d="M-20,60 L820,340" stroke="#FBFBFB" stroke-width="18" fill="none"/><path d="M-20,60 L820,340" stroke="#D9D5D0" stroke-width="2" fill="none"/>
  <text x="560" y="232" font-family="Manrope,Arial" font-size="12" fill="#6E6A66" transform="rotate(19 560 232)">Latgales iela</text>
  <path d="M-20,90 L820,370" stroke="#B9B4AE" stroke-width="2" stroke-dasharray="6 6" fill="none"/>
  <path d="M300,-20 L480,560" stroke="#FBFBFB" stroke-width="8" fill="none"/>
  <g font-family="Manrope,Arial" font-size="13" fill="#575451">
    <circle cx="344" cy="174" r="4" fill="#8A8580"/><text x="352" y="170">${t('loc.m_tram')} · ${m(330)}</text>
    <circle cx="424" cy="207" r="4" fill="#8A8580"/><text x="432" y="203">${t('loc.m_dole')} · ${m(250)}</text>
    <circle cx="458" cy="224" r="4" fill="#8A8580"/><text x="466" y="238">${t('loc.m_vca')}</text>
    <circle cx="224" cy="200" r="4" fill="#8A8580"/><text x="100" y="190">${t('loc.m_kinder')} · ${m(440)}</text>
    <circle cx="131" cy="98" r="4" fill="#8A8580"/><text x="30" y="90">${t('loc.m_school')} · ${m(710)}</text>
    <circle cx="600" cy="419" r="4" fill="#8A8580"/><text x="608" y="432">${t('loc.m_park')}</text>
    <circle cx="370" cy="362" r="4" fill="#4E6573"/><text x="378" y="375">${t('loc.m_prom')} · ${m(90)}</text>
    <circle cx="510" cy="528" r="4" fill="#4E6573"/><text x="520" y="520">${t('loc.m_beach')} · ${m(710)}</text>
  </g>
  <g transform="translate(400,330)"><rect x="-24" y="-24" width="48" height="48" fill="#E06C5F" transform="rotate(19)"/><text x="0" y="5" text-anchor="middle" font-family="Manrope,Arial" font-size="12" font-weight="700" fill="#fff">K</text><text x="0" y="-36" text-anchor="middle" font-family="Manrope,Arial" font-size="13" font-weight="600" fill="#2D2926">KVADRĀTS · Latgales iela 322</text></g>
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
