# Bikes4All — Go-бэкенд учебного сайта

Небольшой HTTP-сервер на Go для статического сайта магазина запчастей Yamaha YBR 125.
Сервер отдаёт файлы сайта и JSON API: каталог товаров и приём заявок с формы.

Используется только стандартная библиотека Go — внешних зависимостей нет.

## Структура

```
server/
├── go.mod
├── main.go          — запуск, флаги, статика, graceful shutdown
├── api.go           — маршруты, JSON, фильтры, middleware
├── products.go      — встроенный каталог и валидация товаров
├── store.go         — хранение заявок в JSON-файле
├── main_test.go     — тесты HTTP-слоя
├── README.md
└── data/
    └── products.json
```

## Требования

- Go 1.26 или новее;
- Windows PowerShell (примеры команд ниже рассчитаны на неё).

## Запуск

`server/` — самостоятельный Go-модуль. Из корня репозитория:

```powershell
go -C server run . -addr :8080 -dir ..
```

Или из каталога сервера:

```powershell
cd server
go run . -addr :8080 -dir ..
```

После запуска сайт доступен по адресу <http://localhost:8080>, API — по
`http://localhost:8080/api/...`.

> `-dir ..` означает «корень репозитория»: при запуске из `server/` это
> каталог уровнем выше. Именно там лежат `index.html`, `css/`, `js/`, `images/`.

> Почему не `go run ./server` из корня? В корне репозитория нет `go.mod`
> или `go.work`, а Go ищет модуль начиная от текущего каталога.
> Команда `go -C server run .` — штатный способ запуска модуля из корня.
> Если в корне один раз выполнить `go work init ./server`, станет работать
> и `go run ./server`, но тогда процесс запускается из корня и статику
> нужно указывать как `-dir .`, а не `-dir ..`.

### Флаги

| Флаг | По умолчанию | Назначение |
| --- | --- | --- |
| `-addr` | `:8080` | адрес и порт HTTP-сервера |
| `-dir` | `..` | корень статики (относительно текущего каталога) |
| `-orders` | пусто | файл заявок; пусто = `<dir>/data/orders.json` |

`-dir` отсчитывается от текущего каталога процесса: при запуске из `server/`
это `..` (корень репозитория), при запуске из корня — `.`.

Пример с отдельным файлом заявок:

```powershell
go run . -addr :8099 -dir .. -orders "$env:TEMP\bikes4all-orders.json"
```

При старте сервер печатает адрес, каталог статики и путь к файлу заявок.

## API

Все ответы — JSON с заголовком
`Content-Type: application/json; charset=utf-8`.

| Метод | Путь | Описание |
| --- | --- | --- |
| `GET` | `/api/health` | проверка работоспособности |
| `GET` | `/api/products` | список товаров с фильтрами |
| `GET` | `/api/products/{id}` | один товар по id |
| `POST` | `/api/orders` | создание заявки |
| `OPTIONS` | `/api/*` | CORS-preflight, ответ 204 |

### GET /api/health

```powershell
curl.exe -s http://127.0.0.1:8080/api/health
```

```json
{"status":"ok","service":"bikes4all-api","time":"2026-11-25T20:00:00Z"}
```

### GET /api/products

Параметры запроса:

| Параметр | Значение |
| --- | --- |
| `q` | поиск по названию и описанию без учёта регистра |
| `category` | `optics`, `electrics`, `body`, `engine` |
| `minPrice` | минимальная цена, целые рубли |
| `maxPrice` | максимальная цена, целые рубли |
| `sort` | `price-asc`, `price-desc`, `title` |

```powershell
curl.exe -s http://127.0.0.1:8080/api/products
curl.exe -s "http://127.0.0.1:8080/api/products?category=body&sort=price-asc"
curl.exe -s "http://127.0.0.1:8080/api/products?q=%D1%84%D0%B0%D1%80%D0%B0"
curl.exe -s "http://127.0.0.1:8080/api/products?minPrice=2000&maxPrice=5000"
```

Ответ (сокращён):

```json
{
  "items": [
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
      "alt": "Фара круглая в комплекте для Yamaha YBR 125",
      "description": "Фара в сборе с кронштейном и поворотниками для YBR 125 2009 года."
    }
  ],
  "total": 1
}
```

Неизвестный `sort`, нецелые или отрицательные `minPrice`/`maxPrice`
возвращают `400`.

### GET /api/products/{id}

```powershell
curl.exe -s http://127.0.0.1:8080/api/products/fara-2009
```

Если товара нет — `404` и `{"error":"товар не найден"}`.

### POST /api/orders

Тело — JSON. Обязательные поля и правила:

| Поле | Правило |
| --- | --- |
| `name` | от 2 до 80 символов |
| `email` | простой email-формат |
| `phone` | строго `+7 (900) 000-00-00` |
| `date` | пусто или `ГГГГ-ММ-ДД` |
| `topic` | `product`, `consultation`, `delivery` |
| `comment` | не длиннее 1000 символов |
| `product` | id товара, необязательное |
| `agreement` | обязательно `true` |

Пример для Windows PowerShell. JSON передаётся через stdin, чтобы не бороться
с кавычками при вызове `curl.exe`:

```powershell
$OutputEncoding = [System.Text.UTF8Encoding]::new($false)

@'
{
  "name": "Иван Петров",
  "email": "ivan@example.com",
  "phone": "+7 (900) 123-45-67",
  "date": "2026-01-15",
  "topic": "product",
  "comment": "Нужна фара",
  "product": "fara-2009",
  "agreement": true
}
'@ | curl.exe -s -X POST "http://127.0.0.1:8080/api/orders" `
  -H "Content-Type: application/json" `
  --data-binary "@-"
```

Успешный ответ — `201`:

```json
{
  "id": "ord_20261125T200000_1a2b3c4d5e6f",
  "createdAt": "2026-11-25T20:00:00Z",
  "message": "Заявка принята"
}
```

Ошибки валидации — `400` с перечнем проблемных полей:

```json
{
  "error": "проверьте поля формы",
  "fields": {
    "email": "некорректный email",
    "agreement": "нужно согласие на обработку персональных данных"
  }
}
```

## Формат ошибок

| Код | Когда | Тело |
| --- | --- | --- |
| `400` | неверный JSON, параметры или поля формы | `{"error":"..."}`, при валидации — ещё `fields` |
| `404` | товар не найден | `{"error":"товар не найден"}` |
| `405` | метод не поддерживается | `{"error":"метод не поддерживается"}` + заголовок `Allow` |
| `413` | тело запроса больше 1 МиБ | `{"error":"тело запроса слишком большое"}` |
| `500` | внутренняя ошибка | `{"error":"внутренняя ошибка сервера"}` |

Внутренние ошибки (например, проблемы с файлом заявок) пишутся в лог сервера,
а клиенту отдаётся только общее сообщение.

## Заявки

По умолчанию заявки сохраняются в `<dir>/data/orders.json`, то есть при
запуске из `server/` с `-dir ..` — в `data/orders.json` корня репозитория.
Файл создаётся автоматически, содержит JSON-массив заявок и обновляется
атомарно: сначала пишется временный файл в том же каталоге, затем он
подменяет основной через `os.Rename`.

Строка `data/orders.json` добавлена в корневой `.gitignore`, поэтому заявки
не попадут в Git. Чтобы не писать в репозиторий вообще, укажите `-orders`
с путём во временном каталоге.

## CORS и заголовки безопасности

Для `/api/` включены:

- `Access-Control-Allow-Origin: *`
- `Access-Control-Allow-Methods: GET, POST, OPTIONS`
- `Access-Control-Allow-Headers: Content-Type`
- `OPTIONS` возвращает `204`;

Для всех ответов выставляются `X-Content-Type-Options: nosniff` и
`Referrer-Policy: strict-origin-when-cross-origin`.

## Проверки

Из каталога `server/`:

```powershell
gofmt -l .
go vet ./...
go test ./...
go build ./...
```

`gofmt -l .` должен ничего не вывести, остальные команды — завершиться успешно.

Тесты поднимают `httptest`-сервер и работают с временным каталогом
(`t.TempDir()`), поэтому настоящий `data/orders.json` они не создают.
