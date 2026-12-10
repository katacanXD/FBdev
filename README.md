# Bikes4all — интернет-магазин запчастей для Yamaha YBR 125

SPA-версия учебного сайта магазина запчастей для Yamaha YBR 125.
Проект переписан с HTML/CSS/JS на **React 19 + Vite 8** в ветке `kr-5`
(контрольная работа №5: компонентная frontend-разработка с подготовкой
к backend API).

Опубликованная версия: <https://katacanxd.github.io/FBdev/>.

## О проекте

Сайт состоит из семи страниц и технической страницы 404. Все страницы
используют общую шапку с мобильным меню, подвал, навигацию и визуальную
систему. Данные каталога загружаются через API-слой, форма заявки
проверяется на клиенте, сохраняется в браузере и отправляется на
Go-бэкенд из папки `server/`, если он запущен.

Структура и содержание страниц сохранены по сравнению с КР №4.
Вместе с тем в КР №5 внесены запрошенные изменения:

1. **На телефоне две карточки товара в ряд.** Раньше была одна колонка.
   Чтобы содержимое помещалось в половину экрана, карточка получила
   компактную типографику: уменьшены отступы, шрифты и высота кнопок,
   описание ограничено тремя строками.
2. **Ссылка на Telegram в подвале — сразу после часов работы.**
   Адрес: <https://t.me/bikes4all>.

Дополнительно добавлены:

- страница **«История Yamaha YBR 125»** (`/history`);
- страница **«Личный кабинет»** (`/account`);
- поиск по названию и сортировка каталога (обязательная база КР №5);
- страница 404 для несуществующих адресов.

## Технологии

- React 19, JSX, функциональные компоненты и хуки;
- Vite 8 — dev-сервер, сборка и превью;
- react-router-dom 7 — маршрутизация SPA;
- CSS: пользовательские свойства, Flexbox, Grid, `clamp()`,
  `aspect-ratio`, `object-fit`, `position: sticky`, `prefers-reduced-motion`,
  медиазапросы Mobile First;
- адаптивные изображения: `srcset`, `sizes`, `<picture>`, WebP;
- HTML-валидация форм (`required`, `type`, `pattern`, `minlength`) и
  собственные сообщения об ошибках;
- `localStorage` — профиль кабинета и история заявок;
- `fetch` + `AbortController` — загрузка каталога и отправка заявок;
- Яндекс Карты JS API 2.1 со статической картой как запасным вариантом;
- Go 1.26 — статика собранного SPA и JSON API (`server/`);
- GitHub Actions — публикация сборки на GitHub Pages.

## Быстрый старт

Требуется Node.js 20.19+ (проверено на Node 26) и npm.

```bash
npm ci
npm run dev
```

Открыть <http://127.0.0.1:5173>. В режиме разработки запросы `/api/*`
проксируются на Go-бэкенд `http://127.0.0.1:8080`, если он запущен
(см. `vite.config.js`).

Сборка и проверка production-версии:

```bash
npm run build
npm run preview
```

Открыть <http://127.0.0.1:4173>.

### Запуск с Go-бэкендом

Сначала собрать frontend, затем запустить сервер:

```powershell
npm run build
go -C server run . -addr :8080 -dir ../dist
```

Открыть <http://127.0.0.1:8080>. Сервер отдаёт собранный SPA из `dist/`
и JSON API; прямые ссылки вида `/catalog`, `/history`, `/account`
возвращают `index.html`, а маршрут разбирает React Router. Заявки
сохраняются в `dist/data/orders.json`.

Тесты бэкенда:

```powershell
go -C server test ./...
```

### Ключ Яндекс Карт

Карта интерактивная только при наличии ключа API. Без ключа
показывается статическая карта и ссылка на Яндекс Карты — вёрстка
и адрес работают в любом случае.

Локально ключ задаётся в `.env` (файл в Git не попадает):

```bash
VITE_MAP_API_KEY=ваш-ключ
```

Для GitHub Pages ключ добавляется один раз в настройках репозитория:
**Settings → Secrets and variables → Actions → New repository secret**
с именем `VITE_MAP_API_KEY`. Workflow передаёт его в сборку:

```yaml
VITE_MAP_API_KEY: ${{ secrets.VITE_MAP_API_KEY || vars.VITE_MAP_API_KEY }}
```

Можно использовать и **Variable** вместо **Secret** — ключ всё равно
попадает в клиентский JavaScript, поэтому ограничьте его по HTTP referrer
в кабинете Яндекс Разработчика (например, `katacanxd.github.io`).
После добавления ключа нужен новый деплой: push в `kr-5` или
**Actions → Deploy Bikes4all to GitHub Pages → Run workflow**.

## Маршруты

| Адрес | Страница | Содержимое |
| --- | --- | --- |
| `/` | `HomePage` | hero, преимущества, популярные товары, спецпредложение, диалог заявки |
| `/catalog` | `CatalogPage` | фильтры, поиск, сортировка, список из семи товаров |
| `/product` | `ProductPage` | карточка фары, характеристики, отзывы |
| `/order` | `OrderPage` | форма заявки |
| `/contacts` | `ContactsPage` | контакты, карта, доставка, обратная связь |
| `/history` | `HistoryPage` | история модели, хронология поколений, характеристики |
| `/account` | `AccountPage` | демо-вход, профиль, список заявок |
| `*` | `NotFoundPage` | страница 404 |

## Структура проекта

```text
FBdev/
├── .github/workflows/
│   └── deploy-pages.yml       # сборка и публикация SPA на GitHub Pages
├── public/
│   ├── images/                # фотографии товаров, hero, favicon
│   │   └── history/           # сюда кладутся фото для страницы истории
│   └── products.json          # mock-данные каталога
├── scripts/
│   └── postbuild-pages.mjs    # 404.html и .nojekyll для GitHub Pages
├── src/
│   ├── api/
│   │   └── productsApi.js     # getProducts(), getProductById()
│   ├── components/
│   │   ├── AccountLoginForm.jsx
│   │   ├── AccountProfileForm.jsx
│   │   ├── AgreementField.jsx
│   │   ├── Breadcrumbs.jsx
│   │   ├── CatalogFilters.jsx
│   │   ├── FeatureList.jsx
│   │   ├── FeedbackForm.jsx
│   │   ├── FormField.jsx
│   │   ├── HistoryFigure.jsx
│   │   ├── Layout.jsx
│   │   ├── MapEmbed.jsx
│   │   ├── OrderDialog.jsx
│   │   ├── OrderForm.jsx
│   │   ├── ProductCard.jsx
│   │   ├── ProductList.jsx
│   │   ├── ProductSpecs.jsx
│   │   ├── Rating.jsx
│   │   ├── ReviewsList.jsx
│   │   ├── ScrollManager.jsx
│   │   ├── ScrollTopButton.jsx
│   │   ├── SiteFooter.jsx
│   │   ├── SiteHeader.jsx
│   │   ├── SkipLink.jsx
│   │   ├── SpecsTable.jsx
│   │   └── StateMessage.jsx
│   ├── config/
│   │   └── site.js            # телефон, адрес, часы, Telegram, меню
│   ├── data/
│   │   ├── history.js         # пути и подписи фотографий истории
│   │   └── reviews.js         # отзывы о фаре
│   ├── hooks/
│   │   ├── useFormValidation.js
│   │   ├── useLocalStorage.js
│   │   ├── usePageMeta.js
│   │   └── useProducts.js
│   ├── lib/
│   │   ├── format.js          # цены, скидки, склонения, даты
│   │   ├── orders.js          # localStorage + POST /api/orders
│   │   └── validation.js      # тексты ошибок формы
│   ├── pages/
│   │   ├── AccountPage.jsx
│   │   ├── CatalogPage.jsx
│   │   ├── ContactsPage.jsx
│   │   ├── HistoryPage.jsx
│   │   ├── HomePage.jsx
│   │   ├── NotFoundPage.jsx
│   │   ├── OrderPage.jsx
│   │   └── ProductPage.jsx
│   ├── styles/
│   │   ├── style.css          # визуальная система и компоненты
│   │   ├── responsive.css     # адаптивность, две карточки на телефоне
│   │   └── pages.css          # новые страницы, состояния, карта
│   ├── App.jsx                # маршруты
│   └── main.jsx               # точка входа, CSS, BrowserRouter
├── server/                    # Go-бэкенд: API, статика, тесты
│   ├── main.go
│   ├── api.go
│   ├── products.go
│   ├── store.go
│   ├── main_test.go
│   ├── data/products.json
│   └── README.md
├── lighthouse/                # отчёты прошлых этапов (КР №4)
├── index.html                 # HTML-оболочка Vite
├── package.json
├── vite.config.js
├── .env.example
└── README.md
```

## Данные и API-слой

Товары лежат в `public/products.json`. Объект товара содержит:

```json
{
  "id": "fara-2009",
  "title": "Фара круглая в комплекте",
  "category": "optics",
  "categoryLabel": "Оптика",
  "price": 3200,
  "discountPercent": 10,
  "rating": 4.8,
  "reviews": 126,
  "isAvailable": true,
  "year": "2009",
  "sku": "B4A-2409",
  "image": "images/fara-kruglaya-komplekt-yamaha-ybr125-2009.jpg",
  "webpSrcSet": "images/fara-320.webp 320w, images/fara-500.webp 500w",
  "imageSrcSet": "images/fara-320.jpg 320w, images/fara-kruglaya-komplekt-yamaha-ybr125-2009.jpg 500w",
  "isFeatured": true,
  "isHit": true,
  "isNew": false
}
```

Поля `isFeatured`, `isHit`, `isNew`, `webpSrcSet`, `imageSrcSet`,
`imageWidth`, `imageHeight` добавлены при переносе разметки карточек
в React, чтобы карточки и адаптивные изображения собирались из данных,
а не дублировались в JSX.

`src/api/productsApi.js`:

- `getProducts()` — загружает mock-файл, поддерживает массив и ответ
  backend-а `{ items, total }`;
- `getProductById(id)` — ищет товар по id и выбрасывает понятную ошибку,
  если товара нет.

`useProducts` / `useProduct` хранят состояния `products`, `isLoading`,
`error`, отменяют запрос через `AbortController` при размонтировании
и позволяют повторить загрузку. Когда backend будет отдавать каталог
сам, в `productsApi.js` достаточно поменять адрес mock-файла на
`/api/products`.

## Компонентная структура

- `Layout` — общий каркас: `SkipLink`, шапка, `main`, подвал,
  кнопка «Наверх», управление прокруткой;
- `SiteHeader` — шесть пунктов меню, `NavLink` с `aria-current`,
  «бургер» с `aria-expanded`, Escape и закрытием после перехода;
- `SiteFooter` — бренд, навигация, контакты, Telegram, копирайт;
- `ProductCard` / `ProductList` — карточка и сетка товаров, бейджи,
  рейтинг, адаптивные `<picture>`/`srcset`;
- `CatalogFilters` — категории, цена, поиск, сортировка;
- `OrderForm` — общая форма для страницы `/order` и диалога на главной;
- `OrderDialog` — нативный `<dialog>` через портал, Escape, возврат фокуса;
- `FormField` / `AgreementField` — переиспользуемые поля с подсказкой
  и ошибкой, связанной через `aria-describedby`;
- `FeedbackForm` — форма обратной связи с другим набором полей;
- `AccountLoginForm` / `AccountProfileForm` — вход и редактирование
  профиля личного кабинета;
- `MapEmbed` — интерактивная карта, статическая карта и ссылка-запасной
  вариант;
- `ProductSpecs` / `SpecsTable` / `ReviewsList` — таблица характеристик
  с `caption` и `scope` и отзывы;
- `HistoryFigure` — фото истории с запасным изображением;
- `StateMessage` — единые состояния загрузки, ошибки и пустого списка.

## Каталог

Сохранены исходные фильтры по категории и цене. В блок «Фильтры»
добавлены поиск по названию и сортировка (по цене и названию) —
обязательная база КР №5. Поиск ищет по названию без учёта регистра,
цена фильтруется по итоговой цене со скидкой, `sort()` применяется
к копии массива. После применения обновляются количество найденных
товаров и пустое состояние.

## Формы и валидация

Форма заявки есть на странице `/order` и в диалоге на главной.
Проверяются:

- имя — обязательное, не короче двух символов;
- e-mail — `type="email"`;
- телефон — маска `+7 (900) 000-00-00`;
- тема — обязательный `select`;
- согласие — обязательный чекбокс.

Ошибка показывается под полем (`aria-describedby`, `aria-invalid`),
над формой выводится сводка с `role="alert"`, фокус переходит в первое
невалидное поле. Пустые поля проверяются при отправке, заполненные —
при уходе из поля. После успешной отправки форма очищается, сообщение
получает фокус.

Заявка:

1. сохраняется в `localStorage` (`bikes4all.orders`) и сразу появляется
   в личном кабинете;
2. отправляется на `POST /api/orders`, если Go-сервер запущен;
3. при отсутствии сервера интерфейс работает в демонстрационном режиме,
   причина пишется в консоль — как в КР №4.

Демонстрационные функции КР №4 сохранены: `formatPrice`,
`calculateDiscount`, `calculateFinalPrice`, `getProductStatus`,
`createProductSummary`, вывод расчётов в консоль и блок
спецпредложения на главной.

## Личный кабинет

Личный кабинет — демонстрационный: серверной авторизации нет, пароль
не запрашивается. Пользователь вводит имя, e-mail и телефон, данные
профиля хранятся в `localStorage` (`bikes4all.account`).

В кабинете можно:

- посмотреть и изменить профиль, выйти из кабинета;
- увидеть заявки, отправленные с этого устройства (`bikes4all.orders`);
- посмотреть товар, тему, комментарий, дату и номер заявки на сервере.

Заявки сохраняются в браузере, поэтому после выхода из кабинета они
остаются.

## Страница истории Yamaha YBR 125

Страница `/history` рассказывает о четырёх поколениях модели
(2004–2015), её характере и характеристиках. Материал сверен
с открытыми источниками; ссылка на Википедию указана в конце страницы.

Для фотографий подготовлены три места. Положите файлы в
`public/images/history/`:

| Файл | Где используется |
| --- | --- |
| `ybr-2004.jpg` | главное фото страницы |
| `ybr-2009.jpg` | галерея после хронологии |
| `ybr-2015.jpg` | галерея после хронологии |

Пока файлов нет, вместо них показывается `images/bike.jpg`, поэтому
вёрстка не ломается. Если фото в PNG или WebP, поменяйте расширение
в `src/data/history.js`.

## Стили и адаптивность

Визуальная система перенесена из КР №4: бумажный фон, белые карточки,
графит, янтарный акцент `#c2410c`, Manrope и IBM Plex Mono.

Основные точки перелома:

| Ширина | Что происходит |
| --- | --- |
| до 639px | **две карточки товара в ряд**, компактные карточки, «бургер» |
| 480px | кнопки hero и товара в строку, контакты в две колонки |
| 640px | две колонки карточек, обычная таблица характеристик |
| 768px | форма в две колонки, отзывы в две, подвал в две |
| 900px | меню в строку (шесть пунктов), hero и товар в две колонки |
| 1024px | каталог `280px + 1fr`, sticky-фильтр, три колонки на главной |
| 1280px | каталог снова в три колонки, преимущества в четыре |

На ширинах 360, 390, 430, 768, 1024 и 1440 px проверено отсутствие
горизонтального скролла; на 360 px карточки имеют ширину около 150 px
и остаются читаемыми.

## Доступность

- ссылка пропуска к содержимому и один `h1` на страницу;
- `aria-current` у активного пункта меню, `aria-expanded` у «бургера»;
- подписи `label` у всех полей, ошибки через `aria-describedby`
  и `aria-invalid`, сводка `role="alert"`;
- нативный `<dialog>`: `aria-labelledby`, Escape, возврат фокуса;
- таблицы с `caption`, `scope="col"` и `scope="row"`;
- осмысленные `alt`, декоративные звёзды и иконки скрыты;
- единый видимый фокус `:focus-visible`;
- уважение `prefers-reduced-motion`.

Отчёты Lighthouse прошлых этапов лежат в `lighthouse/` и относятся
к прежней HTML-версии. Для React-версии доступность проверялась
вручную по тем же критериям: клавиатура, фокус, подписи, контраст
цветов (палитра не менялась).

## Публикация на GitHub Pages

В репозитории есть workflow `.github/workflows/deploy-pages.yml`:
он собирает проект и публикует `dist/` на GitHub Pages.
Default-ветка репозитория сейчас — `kr-5`, поэтому workflow
срабатывает на push в неё и в `main`, а также запускается вручную
через **Actions → Deploy Bikes4all to GitHub Pages → Run workflow**.

### Настройки Pages (уже включены)

В репозитории выбран источник **GitHub Actions**:
<https://github.com/katacanXD/FBdev/settings/pages> →
**Build and deployment → Source: GitHub Actions**.

> Если когда-нибудь вернуть **Deploy from a branch**, новая сборка
> перестанет публиковаться: branch-сборка будет искать `index.html`
> в корне React-проекта и сайт окажется пустым.

### Как выпустить новую версию

1. Закоммитить изменения в `kr-5` (default-ветку) и запушить.
2. Workflow сам соберёт SPA и опубликует его; прогресс виден
   на вкладке **Actions**.
3. Адрес сайта — <https://katacanxd.github.io/FBdev/>.
4. При необходимости запустить деплой вручную: **Actions →
   Deploy Bikes4all to GitHub Pages → Run workflow**.

Если позже изменения будут сливаться в `main`, workflow сработает
и на этот push — оба имени ветки указаны в `on.push.branches`.

### Как устроена сборка для Pages

- `npm run build` — обычная сборка в `dist/` с корневым путём;
- `npm run build:pages` — сборка с базой `/FBdev/`, копированием
  `index.html` в `404.html` и файлом `.nojekyll`;
- в workflow базовый путь подставляется из имени репозитория
  (`VITE_BASE`), поэтому форк с другим именем тоже соберётся;
- `BrowserRouter` получает тот же базовый путь, поэтому прямые ссылки
  на `/catalog`, `/history` и `/account` работают после обновления
  страницы;
- `404.html` — это копия `index.html`, поэтому GitHub Pages не отдаёт
  свою страницу 404, а запускает SPA, который показывает
  маршрут `*`.

## Предыдущие этапы

| Работа | Тема | Где осталась |
| --- | --- | --- |
| КР №1 | HTML/CSS, многостраничный сайт | ветки `feature/*`, `fix/*` |
| КР №2 | Bootstrap | ветки `kr2*`, `feature/bootstrap-*` |
| КР №3 | адаптивность и доступность | ветка `feature/kr3-responsive-a11y` |
| КР №4 | JavaScript, DOM, формы, Go-бэкенд | ветка `feature/kr4-js-shop` |
| КР №5 | React + Vite SPA | ветка `kr-5` |

## Автор

ФИО: Чернышов Ярослав Павлович
Группа: ЭФБО-10-25

Ссылка на репозиторий: <https://github.com/katacanXD/FBdev>
