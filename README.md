# ContactKit

Генератор статической контактной страницы для малого бизнеса: один
`config.json` превращается в `index.html`, `styles.css`, favicon и файл
визитки `.vcf`. Без фреймворков, npm-зависимостей, сборщиков, CDN и внешних
запросов.

Страница рассчитана на телефон, WhatsApp, Telegram, ВКонтакте, почту, адрес со
ссылкой на карту, часы приёма и скачивание vCard. Есть кнопка «Позвонить»,
копирование телефона и почты, адаптив под 390 и 1280 px.

Демо: `site/index.html` — мастерская «Форма». Промо-страница проекта:
`docs/index.html`.

## Требования

- Node.js 22+ (проверено на Node 26.13.1).
- 0 npm-зависимостей: только `node:fs`, `node:path`, `node:crypto`,
  `node:util`, `node:test`.
- Сеть не используется ни при сборке, ни на сгенерированной странице.

## Быстрый старт

```bash
cd /home/mesopfile/Projects/income/contactkit
npm test            # 18 тестов node:test
npm run build       # config.json -> site/
npm run verify      # check + test + build
```

Разово без npm:

```bash
node src/generate.js --config config.json --out site
```

CLI печатает JSON:

```json
{"ok":true,"out":".../site","files":[{"path":"favicon.svg","bytes":301}, ...]}
```

Открыть `site/index.html` напрямую или отдать любым статическим сервером.

## Конфиг

Обязательны только `business.name` и `contact.phone`. Остальные поля
опциональны; если соцсеть не указана, её строка и кнопка не появляются.

```json
{
  "meta": {
    "lang": "ru",
    "title": "Мастерская «Форма» — контакты",
    "description": "Описание для поиска и превью",
    "siteUrl": "https://forma.example/",
    "footerNote": "Москва · с 2017 года"
  },
  "business": {
    "name": "Мастерская «Форма»",
    "city": "Москва",
    "founded": "2017",
    "monogram": "Ф",
    "tagline": "Реставрация и обивка мебели",
    "description": "Короткий абзац о business"
  },
  "contact": {
    "phone": "+7 495 120-38-46",
    "phoneNote": "Пн–Пт, 10:00–20:00",
    "whatsapp": "+7 916 240-18-73",
    "whatsappNote": "Фото и замеры",
    "telegram": "@forma_workshop",
    "telegramNote": "Быстрые вопросы",
    "vk": "forma.workshop",
    "vkNote": "Процесс и работы",
    "email": "hello@forma.example",
    "emailNote": "Для смет",
    "address": "Москва, Нижняя Сыромятническая ул., 10, стр. 2",
    "mapUrl": "https://yandex.ru/maps/?text=...",
    "mapLabel": "Открыть в Яндекс Картах"
  },
  "hours": {
    "title": "Часы приёма",
    "entries": [
      {"days": "Пн–Пт", "time": "10:00–20:00"},
      {"days": "Сб", "time": "11:00–17:00"},
      {"days": "Вс", "time": "по записи"}
    ],
    "note": "Приём по записи"
  },
  "actions": {
    "call": true,
    "whatsapp": true,
    "telegram": true,
    "vk": true,
    "email": true,
    "copy": true,
    "vcard": true
  },
  "theme": {
    "accent": "#9c3f28",
    "ink": "#241f1a",
    "paper": "#e9e1d2",
    "surface": "#fbf7ef"
  },
  "vcard": {
    "firstName": "Анна",
    "lastName": "Ковалёва",
    "organization": "Мастерская «Форма»",
    "title": "Основатель, реставратор",
    "fileName": "forma.vcf"
  }
}
```

Полный рабочий пример — `config.json`.

### Нормализация контактов

- Телефон: из значения берутся только цифры, получается `tel:+7...`.
- WhatsApp: номер превращается в `https://wa.me/<digits>`.
- Telegram: принимается `@handle`, `handle`, `t.me/handle` или полная ссылка.
- VK: принимается `handle`, `vk.com/handle` или полная ссылка.
- `mapUrl` и `meta.siteUrl`: только `http(s)`, без логина и пароля.
- Цвета темы: только `#rrggbb`, иначе генерация останавливается.
- `vcard.fileName`: `[A-Za-z0-9._-].vcf`, без `..`, чтобы не писать вне каталога.

`actions` по умолчанию все `true`. `false` скрывает соответствующую строку или
кнопку; `actions.vcard: false` ещё и не создаёт `.vcf`. Контакты, выключенные
через `actions`, не попадают и в JSON-LD.

## Что генерируется

```
site/
├── index.html
├── styles.css
├── favicon.svg
└── forma.vcf
```

- `index.html` — семантическая страница, Open Graph, canonical (если есть
  `siteUrl`), JSON-LD `LocalBusiness`.
- `styles.css` — один файл, системные шрифты, без `@import`, `@font-face` и
  `url(http...)`.
- `favicon.svg` — монограмма из конфига.
- `.vcf` — vCard 3.0, CRLF, экранирование, складывание строк по 75 байт UTF-8.

## Копирование и «Позвонить»

Ссылка «Позвонить» использует `tel:` и работает без JS. Копирование телефона и
почты использует `navigator.clipboard` с fallback на `execCommand`; при
отключённом JS ссылки и данные остаются доступны.

Страница не отправляет формы, не ставит cookie, не использует аналитику и не
делает сетевых запросов. Внешние ссылки ведут только на выбранные контакты и
карту.

## Безопасность

- Весь текст и атрибуты экранируются; JSON-LD не может закрыть `<script>`.
- URL-схемы и цвета валидируются, имя vCard-файла санитизируется.
- Встроенный CSP: `default-src 'none'`, стили только `self`, два inline-скрипта
  разрешены по SHA-256, без `unsafe-inline` и `unsafe-eval`.
- Копирование не использует inline style и не требует CDN.

Подробности и ограничения — `SECURITY.md`.

## Структура

```
contactkit/
├── config.json               демо-конфиг
├── src/
│   ├── generate.js           CLI
│   └── lib/
│       ├── config.js         валидация и нормализация
│       ├── css.js            генерация styles.css
│       ├── escape.js         HTML/JSON-экранирование
│       ├── html.js           разметка, CSP, JSON-LD, favicon
│       ├── page-script.js    inline-скрипт копирования
│       ├── site.js           сборка файлов
│       ├── urls.js           tel/WhatsApp/Telegram/VK/URL
│       └── vcard.js          vCard 3.0 и folding
├── tests/                    node:test
├── site/                     сгенерированное демо
├── docs/index.html           промо-страница
├── .github/workflows/ci.yml
├── README.md
├── SECURITY.md
└── LICENSE
```

## Проверка

```bash
npm run check   # node --check всех исходников и тестов
npm test        # 18 тестов: генерация, экранирование, vCard, отсутствие CDN
npm run build   # пересобрать site/
```

Тесты проверяют: создание четырёх файлов, `tel:`/WhatsApp/Telegram/VK/карту,
часы, кнопку и копирование, минимальный конфиг, отключение `actions`,
детерминированность, JSON-ответ CLI, HTML- и атрибутное экранирование,
JSON-LD, отказ от `javascript:`/`data:` и плохих цветов, vCard CRLF и folding,
отсутствие CDN, внешних шрифтов и скриптов, консистентность CSP-хешей.

## Ограничения

- Одна страница на один конфиг; списка сотрудников и нескольких адресов нет.
- Тема задаётся четырьмя цветами, без произвольного CSS.
- Форматирование телефона для показа берётся из конфига; ссылки — из цифр.
- Карта только ссылкой, без встроенного iframe и API-ключей.
- QR-кода, формы заявки, аналитики и cookie-баннера нет.
- vCard 3.0 для совместимости; фото, соцсети и гео в файл не пишутся.
- Сгенерированные страницы не индексируются автоматически: нужен хостинг,
  домен и `sitemap`/`robots.txt` на стороне владельца.

## Лицензия

MIT, см. `LICENSE`.
