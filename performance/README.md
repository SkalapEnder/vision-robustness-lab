# Замеры производительности

Второй ассаймент сравнивает четыре версии журнала событий.

| Версия | Где в git | Что изменилось |
|---|---|---|
| Начальная | ветка `assignment-2-initial` | 5 000 строк в таблице, без оптимизаций |
| Мемоизация | коммит `d15dc93` | `React.memo`, `useMemo`, `useCallback` |
| Виртуализация | коммит `4514b5d` | `react-window` |
| Итоговая | коммит `c30a1ad` | `React.lazy` и `Suspense` |

Числа лежат в `results/`, скриншоты Lighthouse в `screenshots/`.

## Повторить замеры скриптом

Нужен установленный Google Chrome. Если он лежит в другом месте, укажите путь в переменной `CHROME_PATH`.

Отклик, размер файлов и Lighthouse измеряются на обычной сборке:

```bash
npm run build
npm start
node performance/measure.mjs actions http://localhost:3000 performance/results/my-actions.json
node performance/measure.mjs load http://localhost:3000 performance/results/my-load.json
node performance/measure.mjs lighthouse http://localhost:3000 performance/results/my-lighthouse.json
```

Число отрисовок измеряется на сборке для профилирования:

```bash
npx next build --profile --no-mangling
npm start
node performance/measure.mjs render http://localhost:3000 performance/results/my-render.json
```

`npm start` занимает терминал, поэтому замеры запускаются во втором. Другие программы на это время лучше закрыть.

## Скриншоты React DevTools Profiler

1. Установите в Chrome расширение React Developer Tools.
2. Создайте рядом папку с начальной версией, текущая при этом не изменится:

   ```bash
   git worktree add ../vrl-initial assignment-2-initial
   cd ../vrl-initial
   npm ci
   npx next build --profile --no-mangling
   npm start -- -p 3001
   ```

3. Откройте http://localhost:3001, войдите и перейдите в журнал.
4. В DevTools откройте вкладку Profiler, нажмите запись, введите в поиск букву «г» и остановите запись.
5. Сделайте скриншоты вкладок Flamegraph и Ranked: в начальной версии видны тысячи `JournalRow`.
6. Соберите так же основную папку и повторите те же действия.

Когда папка больше не нужна: `git worktree remove ../vrl-initial`.
