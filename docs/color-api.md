# Цвет рождения — публичный API

Базовый адрес: https://colorstrology.ru. GET без авторизации.

- [/api/today](https://colorstrology.ru/api/today) — JSON на сегодня по Москве: dateText, name, hex (без #), feature, keywords (строка).
- [/api/card/today](https://colorstrology.ru/api/card/today) — PNG на сегодня по Москве.
- [/api/card/1031](https://colorstrology.ru/api/card/1031) — PNG на 31 октября. Замените 1031 на дату ММДД, включая 0229.

Параметр format для обоих маршрутов PNG:

| Значение | Размер | Применение |
| --- | --- | --- |
| story (по умолчанию) | 1080×1920 | Истории |
| [portrait](https://colorstrology.ru/api/card/today?format=portrait) | 1080×1350 | Лента Threads |
| [square](https://colorstrology.ru/api/card/today?format=square) | 1080×1080 | Квадрат |
| [og](https://colorstrology.ru/api/card/1031?format=og) | 1200×630 | Превью ссылки на дату |

Неизвестный формат возвращает 400, несуществующая дата — 404.
Старые /api/og, /api/og/vertical и /api/og/square используют отдельный дизайн.
