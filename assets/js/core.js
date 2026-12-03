// Kvadrāts v2: ядро. Язык и словари, формат чисел, данные (грузятся один раз и кэшируются),
// SVG-планы (кэш в виде blob-URL), localStorage, мелкие утилиты. Без зависимостей.

export const LANGS = ['en', 'lv', 'ru'];
export const NB = ' ';
export const PHONE = '+371 20 000 322';
export const PHONE_HREF = 'tel:+37120000322';
export const WA = 'https://wa.me/37120000322';
export const EMAIL = 'hello@kvadrats.example';
export const REDUCED = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export const S = { lang: 'en', dict: {}, dicts: {}, loft: null };   // loft: номер лофта открытой страницы (для «Оставить заявку» в нижней панели)

// ---------- localStorage (может быть недоступен: приватный режим) ----------
export const store = {
  get(k, d) { try { const v = localStorage.getItem('kv.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('kv.' + k, JSON.stringify(v)); } catch (e) { /* нет хранилища */ } },
};

// ---------- версия сборки против кэша браузера (window.KV_VER ставит build/stamp.py в index.html) ----------
export const VER = (typeof window !== 'undefined' && window.KV_VER) || '';
export const vurl = u => VER && !u.includes('?') ? u + '?v=' + VER : u;

// ---------- загрузка JSON с кэшем ----------
const cache = new Map();
export function getJSON(url) {
  if (!cache.has(url)) {
    cache.set(url, fetch(vurl(url)).then(r => { if (!r.ok) throw new Error(url + ' ' + r.status); return r.json(); })
      .catch(e => { cache.delete(url); throw e; }));
  }
  return cache.get(url);
}

export async function loadLang(lang) {
  if (!S.dicts[lang]) S.dicts[lang] = await getJSON('data/i18n/' + lang + '.json');
  S.lang = lang; S.dict = S.dicts[lang];
  document.documentElement.lang = lang;
  store.set('lang', lang);
}

// t('home.h1', {n: 5}) → строка из словаря; при отсутствии ключа: английский словарь, затем сам ключ
export function t(key, vars) {
  let v = dig(S.dict, key);
  if (v == null && S.dicts.en) v = dig(S.dicts.en, key);
  if (v == null) { if (S.debug) console.warn('i18n: нет ключа', key); return key; }
  if (vars && typeof v === 'string') v = v.replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? vars[k] : m));
  return v;
}
function dig(o, key) { return key.split('.').reduce((a, k) => (a && a[k] != null ? a[k] : null), o); }
// множественное число: в словаре объект {one, few, many, other, zero}
const PR = {};
export function tp(key, n, vars) {
  const forms = t(key);
  if (typeof forms === 'string') return forms.replace('{n}', n);
  const pr = PR[S.lang] || (PR[S.lang] = new Intl.PluralRules(S.lang));
  const f = forms[pr.select(n)] || forms.other;
  return f.replace('{n}', fmt(n)).replace(/\{(\w+)\}/g, (m, k) => (vars && vars[k] != null ? vars[k] : m));
}

// ---------- числа ----------
export function fmt(n) { return n == null ? '' : String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, NB); }
export function money(n) { return n == null ? t('c.on_request') : fmt(n) + NB + '€'; }
export function dec(v, d) { const s = d == null ? String(v) : Number(v).toFixed(d); return S.lang === 'en' ? s : s.replace('.', ','); }
export function m2() { return S.lang === 'ru' ? 'м²' : 'm²'; }
export function area(a) { return dec(a) + NB + m2(); }
export function meters(v) { return dec(v) + NB + (S.lang === 'ru' ? 'м' : 'm'); }
export function no(n) { return t('c.no') + NB + n; }
export function pm(x) { return x.p ? Math.round(x.p / (x.ai || x.a)) : null; }   // €/м² по площади внутри (v4)
// площадь лофта: «103,9 м² + лоджия 8,3 м²», если разбивка по планам есть (x.as), иначе одна цифра из прайса
export function outKind(x) { return x.ft.includes('pb') && !x.ft.includes('lg') ? 'pb' : 'lg'; }
const area1 = v => dec(v, 1) + NB + m2();   // площади с одним знаком: «3,0 м²» (А7)
export function aptArea(x) { return x.as ? area1(x.ai) + ' + ' + t('c.plus_' + outKind(x), { a: area1(x.al) }) : area(x.a); }
// коротко для таблиц и ярлыков: «103,9 + 8,3»
// порог площади в подписях коллекций (А12): из данных, по показываемой площади (внутри, если есть разбивка)
export function collVars(s) { return { amin: dec(Math.floor(s.area_show_min * 10) / 10), amax: dec(Math.ceil(s.area_show_max * 10) / 10) }; }
export function aptAreaShort(x) { return x.as ? dec(x.ai, 1) + NB + '+' + NB + dec(x.al, 1) : dec(x.a); }
// ипотека: взнос 15 %, 3,9 % годовых, 30 лет, аннуитет. Одна функция на все страницы (главная, каталог, квартира).
export function mortgage(price, dp = 15, rate = 3.9, years = 30) {
  const L = price * (1 - dp / 100), r = rate / 100 / 12, n = years * 12;
  return r ? L * r / (1 - Math.pow(1 + r, -n)) : L / n;
}

// ---------- ссылки ----------
export function href(path) { return '#/' + S.lang + (path ? '/' + path.replace(/^\//, '') : ''); }
export function aptPath(x) { return 'apartments/' + x.u + '/' + x.f + '/' + x.n; }
export function floorPath(u, f) { return 'apartments/' + u + '/' + f; }

// ---------- данные ----------
let APTS = null;
export async function apts() {
  if (APTS) return APTS;
  const d = await getJSON('data/apartments.json');
  const byN = {};
  d.items.forEach(x => { byN[x.n] = x; });
  APTS = { items: d.items, byN };
  return APTS;
}
export const summary = () => getJSON('data/summary.json');
export const floorsData = () => getJSON('data/floors.json');
export const buildingData = () => getJSON('data/building.json');
export const mapData = () => getJSON('data/map.json');
export const imagesData = () => getJSON('data/images.json');

// SVG-план этажа или квартиры: текст грузится один раз, подпись лифта заменяется на язык, отдаётся blob-URL
const svgCache = new Map();
const LIFT = { en: 'LIFT', lv: 'LIFTS', ru: 'ЛИФТ' };
export function svgUrl(path) {
  const key = path + '|' + S.lang;
  if (!svgCache.has(key)) {
    svgCache.set(key, svgText(path).then(txt => {
      // RU/LV: подпись лифта на языке и десятичная запятая в подписях площадей (В10)
      const s = S.lang === 'en' ? txt : txt.replace(/>LIFT</g, '>' + LIFT[S.lang] + '<').replace(/>(\d+)\.(\d+)</g, '>$1,$2<');
      return URL.createObjectURL(new Blob([s], { type: 'image/svg+xml' }));
    }).catch(e => { svgCache.delete(key); throw e; }));
  }
  return svgCache.get(key);
}
const txtCache = new Map();
function svgText(path) {
  if (!txtCache.has(path)) txtCache.set(path, fetch(vurl(path)).then(r => { if (!r.ok) throw new Error(path); return r.text(); }).catch(e => { txtCache.delete(path); throw e; }));
  return txtCache.get(path);
}
// картинка плана лофта: сразу файл, на RU/LV затем версия с запятыми (через svgUrl)
export function planSrc(imgEl, path) { if (!imgEl || !path) return; imgEl.src = path; if (S.lang !== 'en') svgUrl(path).then(u => { if (imgEl.dataset.path === path) imgEl.src = u; }).catch(() => {}); imgEl.dataset.path = path; }
// предзагрузка в простое
export function idle(fn) { (window.requestIdleCallback || (f => setTimeout(f, 200)))(fn); }

// ---------- картинки: srcset из манифеста images.json ----------
let IMG = {};
export function setImages(m) { IMG = m || {}; }
export function img(base, alt, o = {}) {
  const m = IMG[base];
  const sizes = o.sizes || '100vw';
  const lazy = o.eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"';
  const cls = o.cls ? ' class="' + o.cls + '"' : '';
  const st = o.style ? ' style="' + o.style + '"' : '';
  if (!m) return `<img${cls} src="assets/img/${base}" alt="${esc(alt || '')}" ${lazy}${st}>`;
  const ws = m.w;
  const src = 'assets/img/' + base + '-' + (ws.find(w => w >= 1280) || ws[ws.length - 1]) + '.webp';
  const set = ws.map(w => `assets/img/${base}-${w}.webp ${w}w`).join(', ');
  const w0 = ws[ws.length - 1], h0 = Math.round(w0 / m.ratio);
  if (!o.eager) return `<img${cls} data-src="${src}" data-srcset="${set}" sizes="${sizes}" width="${w0}" height="${h0}" alt="${esc(alt || '')}" decoding="async"${st}>`;
  return `<img${cls} src="${src}" srcset="${set}" sizes="${sizes}" width="${w0}" height="${h0}" alt="${esc(alt || '')}" ${lazy}${st}>`;
}

// ---------- прочее ----------
export function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
export function uniq(a) { return a.filter((v, i, s) => s.indexOf(v) === i); }

// статус квартиры: класс и подпись
export function stCls(s) { return s === 'R' ? 'res' : s === 'S' ? 'sold' : 'free'; }
export function stLabel(s) { return t(s === 'R' ? 'c.st_res' : s === 'S' ? 'c.st_sold' : 'c.st_free'); }
export function ftLabel(f) { return t('ft.' + f); }
export function tags(x, cls = '') { return x.ft.map(f => `<span class="tag${f === 'rv' ? ' red' : ''}${cls}">${esc(ftLabel(f))}</span>`).join(''); }
export function roomsTxt(r) { return tp('c.rooms_n', r); }
export function levelsTxt(l) { return tp('c.levels_n', l); }

// избранное и сравнение (до 4 квартир)
export const fav = {
  list() { return store.get('fav', []); },
  has(n) { return fav.list().includes(n); },
  toggle(n) { const l = fav.list(); const i = l.indexOf(n); if (i < 0) l.push(n); else l.splice(i, 1); store.set('fav', l); return i < 0; },
};
export const cmp = {
  list() { return store.get('cmp', []); },
  has(n) { return cmp.list().includes(n); },
  toggle(n) { const l = cmp.list(); const i = l.indexOf(n); if (i >= 0) { l.splice(i, 1); store.set('cmp', l); return false; } if (l.length >= 4) l.shift(); l.push(n); store.set('cmp', l); return true; },
};

// всплывающее сообщение внизу экрана (не следует за курсором)
let toastT = 0;
export function toast(msg) {
  let el = $('#toast');
  if (!el) { el = document.createElement('div'); el.id = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.textContent = msg; el.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 3200);
}

// модальное окно: содержимое строкой, кнопки с обработчиками; Esc и клик по фону закрывают
let modalClose = null;
export function closeModal() { if (modalClose) modalClose(); }
export function modal(html, onMount) {
  closeModal();
  let m = $('#modal');
  m.innerHTML = `<div class="modal-bg" data-close></div><div class="modal-box" role="dialog" aria-modal="true" tabindex="-1"><button class="modal-x" data-close aria-label="${esc(t('c.close'))}">×</button>${html}</div>`;
  m.classList.add('open'); document.body.classList.add('modal-open');
  const prev = document.activeElement;
  const box = $('.modal-box', m); box.focus();
  function close() { modalClose = null; m.classList.remove('open'); document.body.classList.remove('modal-open'); m.innerHTML = ''; document.removeEventListener('keydown', key); if (prev && prev.focus) prev.focus(); }
  function key(e) { if (e.key === 'Escape') close(); }
  document.addEventListener('keydown', key);
  $$('[data-close]', m).forEach(b => b.addEventListener('click', close));
  modalClose = close;
  if (onMount) onMount(box, close);
  return close;
}

// «Оставить заявку» (бриф v4 §4): имя, телефон, язык общения; номер лофта подставляется сам. Без CRM: заявка
// пишется в localStorage (kv.leads) и в консоль, на экране подтверждение.
export function leadModal(n) {
  const opt = l => `<option value="${l}"${S.lang === l ? ' selected' : ''}>${{ en: 'English', lv: 'Latviešu', ru: 'Русский' }[l]}</option>`;
  modal(`<div class="kick mk">${n ? esc(no(n)) : esc(t('lead.kick'))}</div>
    <h2 class="h3" style="margin:8px 0 12px">${t('lead.h')}</h2>
    <p class="muted small">${t('lead.p')}</p>
    <form class="form-m" id="leadForm">
      ${n ? `<div class="lead-no"><span>${t('lead.loft_l')}</span><b>${no(n)}</b></div>` : ''}
      <label class="field"><span>${t('form.name')} *</span><input name="name" required autocomplete="name" placeholder="${esc(t('form.name_ph'))}"></label>
      <label class="field"><span>${t('form.phone')} *</span><input name="phone" type="tel" required autocomplete="tel" placeholder="+371"></label>
      <label class="field"><span>${t('lead.lang')}</span><select name="language">${LANGS.map(opt).join('')}</select></label>
      <label class="check"><input type="checkbox" name="consent" required> <span>${t('form.consent')}</span></label>
      <div class="btns"><button class="btn primary" type="submit">${t('lead.send')}</button><button class="btn ghost" type="button" data-close>${t('c.cancel')}</button></div>
      <div class="ok" role="status">${n ? t('lead.ok_n', { no: no(n) }) : t('lead.ok')}</div>
    </form>`, box => {
    const f = $('#leadForm', box);
    bindForm(f, { form: 'lead', loft: n });
    f.addEventListener('submit', () => setTimeout(() => {
      if (!f.classList.contains('sent')) return;
      const d = { loft: n, name: f.elements.name.value.trim(), phone: f.elements.phone.value.trim(), language: f.elements.language.value, lang: S.lang, at: new Date().toISOString() };
      const l = store.get('leads', []); l.push(d); store.set('leads', l.slice(-50));
      $$('input, select, button[type=submit]', f).forEach(x => { x.disabled = true; });
    }, 0));
    $('input[name=name]', f).focus();
  });
}

// форма без отправки: проверка полей, подтверждение, запись в консоль
export function bindForm(form, meta) {
  form.setAttribute('novalidate', '');
  form.addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    $$('.field, .check', form).forEach(f => f.classList.remove('err'));
    $$('.ferr', form).forEach(x => x.remove());
    $$('[required]', form).forEach(inp => {
      const v = inp.type === 'checkbox' ? inp.checked : inp.value.trim();
      let bad = !v;
      if (!bad && inp.type === 'tel') bad = inp.value.replace(/\D/g, '').length < 7;
      if (bad) {
        ok = false;
        const wrap = inp.closest('.field, .check');
        wrap.classList.add('err');
        const msg = document.createElement('div'); msg.className = 'ferr';
        msg.textContent = t(inp.type === 'checkbox' ? 'form.err_consent' : inp.type === 'tel' ? 'form.err_phone' : 'form.err_name');
        wrap.appendChild(msg);
      }
    });
    if (!ok) { const first = $('.err input, .err textarea', form); if (first) first.focus(); return; }
    const data = {};
    $$('input,textarea,select', form).forEach(i => { if (i.name) data[i.name] = i.type === 'checkbox' ? i.checked : i.value; });
    $$('.chip.on[data-slot]', form).forEach(c => { (data.slots = data.slots || []).push(c.dataset.slot); });
    console.log('[Kvadrāts, пробная версия] заявка не отправлена, только консоль:', Object.assign({ lang: S.lang, page: location.hash }, meta || {}, data));
    form.classList.add('sent');
    const okEl = $('.ok', form); if (okEl) { okEl.setAttribute('tabindex', '-1'); okEl.focus(); }
  });
}
