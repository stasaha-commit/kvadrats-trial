# Источники и лицензии (пробная версия сайта Kvadrāts v2)

## Шрифты (`assets/fonts/`, размещены локально, без запросов к Google)

| Файл | Гарнитура | Автор | Лицензия |
|---|---|---|---|
| `Playfair-Light-opsz.woff2` | Playfair (переменный, оси opsz 5–1200 и wght 300–400; подмножество latin, latin-ext, cyrillic) | Claus Eggers Sørensen | SIL Open Font License 1.1 (Google Fonts) |
| `Manrope-Regular.woff2`, `Manrope-Medium.woff2`, `Manrope-SemiBold.woff2` | Manrope | Mikhail Sharanda | SIL Open Font License 1.1 (Google Fonts) |

## Программы

- **three.js r160** (`assets/vendor/three.module.js`), © 2010–2023 three.js authors, лицензия MIT (`assets/vendor/three.LICENSE.txt`). Загружается только по кнопке «Повернуть» на странице квартиры.
- Остальной код сайта написан для проекта, без сторонних библиотек.

## Стоковые портреты менеджеров (Unsplash License: бесплатно для коммерческого использования)

Имена менеджеров вымышленные, к людям на фото отношения не имеют. Перед коммерческим запуском заменить на фото реальной команды.

| Файл | Имя на сайте | Автор | Страница фото |
|---|---|---|---|
| `assets/img/team_1-*.webp` | Līga Ozola | Christina @ wocintechchat.com | https://unsplash.com/photos/0Zx1bDv5BNY |
| `assets/img/team_2-*.webp` | Mārtiņš Kalniņš | Md Ishak Rahman | https://unsplash.com/photos/gsxSEDbyzsE |
| `assets/img/team_3-*.webp` | Anna Bērziņa | Christina @ wocintechchat.com | images.unsplash.com/photo-1573497019940-1c28c88b4f3e |

## Материалы проекта

- Съёмка с дрона 2025, фото владельца 2023–2026, рендеры (архитекторы проекта, визуализатор, сайт kvadrats.site), финальный кадр `final_summer` (композит 28.11.2026), видео `assets/video/intro.*` (пережато из `intro_veo.mp4`). Подробно: `Site/Version 1/Video/refs/README.md`, `Site/Version 2/design/mockups/CREDITS.md`.
- Архив: `archive_factory_1930s` (ЛНБ, коллекция промышленного наследия; права на коммерческое использование уточнить), `archive_poster_1924` (плакат В. Линде 1924, скан владельца; права уточнить), `bockslaff` (Латышская Википедия / ntz.lv, около 1900 г., общественное достояние).
- Планы этажей и квартир: SVG из `Sources/Plans/` (старый сайт kvadrats.site) со стилем тонких линий; геометрия не менялась.
- 3D-аксонометрия: `Site/Version 2/design/3d/` (генератор проекта), картинки и JSON для всех 328 квартир.
- Логотипы: бренд-бук Kvadrāts v1.0 (2026).
- Схематические карты нарисованы вручную по координатам `Sources/site sources/Data/map_points.json`.
