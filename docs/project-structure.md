# Описание структуры проекта

Vision Robustness Lab это веб-панель видеомониторинга на Next.js, React, TypeScript и Redux Toolkit. Код разделён по функциям: всё, что относится к одной возможности приложения, лежит в одной папке. Причины решений и схемы описаны в [architecture.md](architecture.md).

## Корень проекта

| Путь | Назначение |
|---|---|
| `src/` | Исходный код приложения |
| `contracts/openapi.json` | Контракт с сервером: адреса, параметры и формат ответов |
| `docs/` | Архитектура, описание структуры и отчёт |
| `public/mockServiceWorker.js` | Файл библиотеки MSW, перехватывает запросы в режиме mock. Создан автоматически |
| `.env.example` | Пример настроек: режим mock или real, адреса серверов |
| `eslint.config.mjs` | Правила кода и границы между слоями |
| `next.config.ts`, `tsconfig.json`, `package.json` | Настройки Next.js и TypeScript, зависимости и команды |

## Слои `src`

| Папка | За что отвечает | Что может импортировать |
|---|---|---|
| `app` | Страницы и маршруты. Собирает готовые части, логики не содержит | `core`, `features`, `shared`, `mocks` |
| `core` | Запуск приложения и связи между модулями | `features`, `shared`, `mocks` |
| `features` | Пять независимых модулей с функциями приложения | Только `shared` |
| `shared` | Общий код, который не знает о модулях | Ничего из других слоёв |
| `mocks` | Mock-сервер с синтетическими данными | Только `shared` |

Модули в `features` не импортируют друг друга, а `app` и `core` подключают их только через `index.ts`. Эти правила проверяет `npm run lint`.

## `app`: страницы

| Файл | Адрес | Содержимое |
|---|---|---|
| `layout.tsx` | все страницы | Общая оболочка: провайдеры и шапка |
| `page.tsx` | `/` | Мониторинг |
| `metrics/page.tsx` | `/metrics` | Метрики моделей |
| `settings/page.tsx` | `/settings` | Настройки, в режиме mock ещё и управление сбоями |
| `globals.css` | все страницы | Общие стили и цвета |

## `core`: сборка приложения

| Файл | Назначение |
|---|---|
| `Providers.tsx` | Подключает store, API-клиент, тему и настройки. Восстанавливает сеанс после перезагрузки |
| `services.ts` | Создаёт API-клиент и store, в режиме mock запускает mock-сервер |
| `store.ts` | Объединяет состояния модулей, при выходе очищает их |
| `listeners.ts` | Связи между модулями, например «новая тревога → уведомление» |
| `ProtectedPage.tsx` | Показывает страницу после входа, а до него форму входа |
| `AppShell.tsx`, `Navigation.tsx` | Шапка и меню |
| `theme.ts`, `storageKeys.ts` | Тема MUI и ключи хранилища браузера |

## `features`: функции приложения

| Модуль | Функция | Главные файлы |
|---|---|---|
| `auth` | Вход на выбранный сервер, профиль, выход | `authSlice.ts`, `useLogin.ts`, `LoginForm.tsx`, `SessionGate.tsx` |
| `monitoring` | Лента событий, фильтры, кадр с рамками моделей | `monitoringSlice.ts`, `useEventsFeed.ts`, `EventsTable.tsx`, `FrameCanvas.tsx` |
| `metrics` | Сводные показатели и карта устойчивости | `metricsSlice.ts`, `robustnessMap.ts`, `RobustnessMap.tsx` |
| `notifications` | Уведомления о тревогах и ошибках | `notificationsSlice.ts`, `NotificationCenter.tsx` |
| `settings` | Тема, размер страницы, частота обновления | `settingsSlice.ts`, `SettingsForm.tsx` |

Внутри модуля код разделён на данные, логику и интерфейс:

| Папка | Роль | Пример из `monitoring` |
|---|---|---|
| `api/` | Данные: запросы к серверу | `eventsApi.ts` |
| `model/` | Логика: состояние и вычисления | `monitoringSlice.ts` |
| `hooks/` | Логика: когда загружать данные и отменять запросы | `useEventsFeed.ts` |
| `ui/` | Интерфейс: контейнер и компоненты отображения | `MonitoringContainer.tsx`, `EventsTable.tsx` |
| `index.ts` | Список того, что модуль отдаёт наружу | `MonitoringContainer`, `monitoringSlice`, `loadEvents` |

Контейнер берёт данные из store и передаёт их компонентам отображения через props. У `notifications` и `settings` нет папок `api` и `hooks`, потому что запросов к серверу они не делают.

## `shared`: общий код

| Папка | Содержимое |
|---|---|
| `api/` | API-клиент, доступ к нему через Context и типы. `schema.d.ts` создаётся командой `npm run api:types` из контракта |
| `store/` | Общая обработка загрузки, успеха и ошибки запроса |
| `hooks/` | `useDebounce` и `useInterval` |
| `ui/` | Общие компоненты: `Panel`, `PageHeader`, `LoadError` |
| `preferences/` | Интерфейс, через который модули читают настройки |
| `config/` | Переменные окружения и список серверов |
| `lib/` | Форматирование дат и чисел, работа с хранилищем браузера |

## `mocks`: mock-сервер

| Файлы | Назначение |
|---|---|
| `browser.ts`, `handlers.ts` | Запуск MSW и ответы на запросы по контракту |
| `events.ts`, `frame.ts`, `robustness.ts`, `random.ts` | Генерация событий, кадров и показателей |
| `servers.ts`, `sessions.ts` | Демо-серверы, пользователи и сеансы |
| `failure.ts`, `MockControls.tsx`, `DemoAccounts.tsx` | Режим ошибок и подсказки для демонстрации |

С настоящим сервером режим меняется переменной `NEXT_PUBLIC_API_MODE=real`, код модулей остаётся прежним.

## Куда добавлять новый код

| Задача | Место |
|---|---|
| Новая функция | Новая папка в `features`, её slice подключить в `core/store.ts` |
| Новая страница | Папка в `app`, содержимое обернуть в `ProtectedPage`, ссылку добавить в `core/Navigation.tsx` |
| Связь между модулями | `core/listeners.ts` |
| Код, нужный нескольким модулям | `shared` |
| Новый запрос к серверу | `contracts/openapi.json`, затем `npm run api:types` и `api/` нужного модуля |
