# Zen Money — лабораторная работа №10–11

## Запуск сервера

```bash
cd task10-11/server
npm install
npm start
```

Сервер запускается по адресу `http://localhost:3001`.

Файл `database.sqlite`, обе таблицы и стартовые категории создаются автоматически при первом запуске. Файл базы не добавляется в Git, поэтому после клонирования проекта достаточно установить зависимости и запустить сервер.

## Запуск клиента

Сначала оставьте сервер запущенным. Затем откройте второй терминал:

```bash
cd task10-11/client
python3 -m http.server 5500
```

Откройте `http://localhost:5500` в браузере.

Клиент разделён на ES-модули:

- `api.js` — все HTTP-запросы к серверу;
- `ui.js` — создание карточек и обновление интерфейса;
- `main.js` — состояние, обработчики форм и связь остальных модулей.

Фильтры сохраняются в `localStorage`, а категории и операции хранятся только в SQLite на сервере.

## Проверка API

Все маршруты проверены реальными HTTP-запросами:

```text
GET /categories
200 [{"id":1,"name":"Еда","type":"expense"},
     {"id":2,"name":"Транспорт","type":"expense"},
     {"id":3,"name":"Зарплата","type":"income"}]

POST /categories
201 {"id":4,"name":"Подарки","type":"expense"}

POST /transactions
201 {"id":1,"amount":1500,"category_id":3,"date":"2026-12-02",
     "comment":"Декабрьская зарплата","category_name":"Зарплата","type":"income"}

GET /transactions?type=income&from=2026-12-01&to=2026-12-31
200 [{"id":1,"amount":1500,"category_id":3,"date":"2026-12-02",
     "comment":"Декабрьская зарплата","category_name":"Зарплата","type":"income"}]

PUT /transactions/1
200 {"id":1,"amount":1700,"category_id":3,"date":"2026-12-02",
     "comment":"Исправленная сумма","category_name":"Зарплата","type":"income"}

DELETE /transactions/1
200 {"message":"Операция удалена"}
```

Также проверены обязательные ошибки:

```text
POST /transactions с category_id=999
400 {"error":"Категория не существует"}

DELETE /transactions/999
404 {"error":"Операция не найдена"}
```
