/**
 * Замеры производительности. Приложение должно быть собрано и запущено.
 *
 *   node performance/measure.mjs <режим> <адрес> <файл.json>
 *
 * Режимы:
 *   render  время отрисовки и число перерисованных компонентов.
 *           Нужна сборка `next build --profile --no-mangling`.
 *   actions     отклик интерфейса, память и число элементов в журнале.
 *   load        размер JavaScript на каждой странице.
 *   lighthouse  показатели Lighthouse для формы входа и журнала.
 *           Для этих трёх режимов нужна обычная сборка.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { gzipSync } from "node:zlib";
import puppeteer from "puppeteer-core";

const [mode, baseUrl, output] = process.argv.slice(2);
// Профилировочная сборка медленнее, а число отрисовок от повтора к повтору не меняется.
const RUNS = mode === "render" ? 3 : 5;
const LIGHTHOUSE_RUNS = 3;
const chromePath =
  process.env.CHROME_PATH ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";

const median = (values) => values.toSorted((a, b) => a - b)[Math.floor(values.length / 2)];
const log = (text) => console.error(`${(performance.now() / 1000).toFixed(1)} с: ${text}`);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Выполняется в странице. Подключается к React так же, как React DevTools, и считает работу. */
function installProbe() {
  const probe = { commits: 0, renderMs: 0, components: {}, eventMs: 0 };
  window.__probe = probe;
  window.__resetProbe = () =>
    Object.assign(probe, { commits: 0, renderMs: 0, components: {}, eventMs: 0 });

  const PERFORMED_WORK = 1;
  const COMPONENT_TAGS = new Set([0, 1, 11, 14, 15]);
  const nameOf = ({ type }) => {
    const target = type?.type ?? type?.render ?? type;
    return target?.displayName ?? target?.name ?? "";
  };
  function visit(fiber, previous) {
    if (fiber === previous) return;
    if (COMPONENT_TAGS.has(fiber.tag) && (!previous || fiber.flags & PERFORMED_WORK)) {
      const name = nameOf(fiber);
      probe.components[name] = (probe.components[name] ?? 0) + 1;
    }
    if (previous && fiber.child === previous.child) return;
    for (let child = fiber.child; child; child = child.sibling) visit(child, child.alternate);
  }
  window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = {
    supportsFiber: true,
    renderers: new Map(),
    inject: () => 1,
    onCommitFiberUnmount() {},
    onPostCommitFiberRoot() {},
    onCommitFiberRoot(_, root) {
      probe.commits += 1;
      probe.renderMs += root.current.actualDuration ?? 0;
      visit(root.current, root.current.alternate);
    },
  };

  // Время от действия пользователя до следующего кадра, из него же складывается INP.
  new PerformanceObserver((list) => {
    for (const { interactionId, duration } of list.getEntries()) {
      if (interactionId) probe.eventMs = Math.max(probe.eventMs, duration);
    }
  }).observe({ type: "event", durationThreshold: 16 });
}

const JOURNAL = '[aria-label="Журнал событий"]';
const clickText = (page, selector, text) =>
  page.evaluateHandle(
    (query, value) =>
      [...document.querySelectorAll(query)].find(
        (element) => element.textContent.trim().startsWith(value) && element.offsetParent,
      ),
    selector,
    text,
  ).then((element) => element.click());

async function logIn(page) {
  log("Вход");
  await page.goto(baseUrl, { waitUntil: "networkidle0" });
  await page.type('input[type="password"]', "parking-demo");
  await page.type('form input[type="text"]', "researcher");
  await page.keyboard.press("Enter");
  await page.waitForSelector('[aria-label="События"] button', { timeout: 30_000 });
}

async function openJournal(page) {
  log("Открытие журнала");
  await clickText(page, "nav a", "Журнал");
  await page.waitForFunction(
    (selector) =>
      (document.querySelector(selector)?.querySelectorAll("tbody tr, [role=row]").length ?? 0) > 5,
    { timeout: 60_000 },
    JOURNAL,
  );
  await sleep(500);
}

/** Нажатие «г». Метод puppeteer для кириллицы вставляет текст без клавиши, и отклик не измерить. */
async function typeLetter(page) {
  const client = await page.createCDPSession();
  const key = { key: "г", code: "KeyU", windowsVirtualKeyCode: 85 };
  await client.send("Input.dispatchKeyEvent", { type: "keyDown", text: "г", ...key });
  await client.send("Input.dispatchKeyEvent", { type: "keyUp", ...key });
  await client.detach();
}

const scenarios = {
  "Ввод буквы в поиск": {
    before: (page) => page.focus('input[type="search"]'),
    act: typeLetter,
  },
  "Очистка поиска": { act: (page) => page.keyboard.press("Backspace") },
  "Сортировка по задержке": { act: (page) => clickText(page, `${JOURNAL} .MuiTableSortLabel-root`, "Задержка") },
  "Кнопка «Обновить»": {
    act: (page) => clickText(page, "main button", "Обновить"),
    settleMs: 1200,
  },
};

/** Каждое действие повторяется несколько раз, в результат идёт медиана. */
async function measureScenarios(page) {
  const samples = {};
  for (let run = 0; run < RUNS; run += 1) {
    for (const [name, { before, act, settleMs = 300 }] of Object.entries(scenarios)) {
      log(`${name}, повтор ${run + 1}`);
      await before?.(page);
      await sleep(200);
      await page.evaluate(() => window.__resetProbe());
      await act(page);
      await page.evaluate(
        () => new Promise((done) => requestAnimationFrame(() => setTimeout(done))),
      );
      await sleep(settleMs);
      (samples[name] ??= []).push(await page.evaluate(() => structuredClone(window.__probe)));
    }
  }
  return Object.fromEntries(
    Object.entries(samples).map(([name, runs]) => [
      name,
      {
        eventMs: median(runs.map(({ eventMs }) => eventMs)),
        eventRuns: runs.map(({ eventMs }) => eventMs),
        renderMs: Math.round(median(runs.map(({ renderMs }) => renderMs)) * 10) / 10,
        renderRuns: runs.map(({ renderMs }) => Math.round(renderMs * 10) / 10),
        commits: median(runs.map(({ commits }) => commits)),
        components: ownComponents(runs.at(-1).components),
      },
    ]),
  );
}

const OWN = /^(Journal|Event|Monitoring|Frame|Robustness|Metrics|Panel|LoadError)/;
const ownComponents = (all) => ({
  total: Object.values(all).reduce((sum, count) => sum + count, 0),
  ...Object.fromEntries(Object.entries(all).filter(([name]) => OWN.test(name))),
});

async function measureRender(page) {
  await logIn(page);
  await sleep(1000);

  // Выбор события в ленте: сколько строк перерисуется кроме выбранной.
  await page.evaluate(() => window.__resetProbe());
  await page.click('[aria-label="События"] tbody tr:nth-child(3) button');
  await sleep(1500);
  const select = await page.evaluate(() => structuredClone(window.__probe));

  await page.evaluate(() => window.__resetProbe());
  await openJournal(page);
  const open = await page.evaluate(() => structuredClone(window.__probe));

  return {
    "Выбор события в ленте": {
      renderMs: Math.round(select.renderMs * 10) / 10,
      commits: select.commits,
      components: ownComponents(select.components),
    },
    "Открытие журнала": {
      renderMs: Math.round(open.renderMs * 10) / 10,
      commits: open.commits,
      components: ownComponents(open.components),
    },
    ...(await measureScenarios(page)),
  };
}

/** Запоминает адреса файлов JavaScript, которые страница запросила у приложения. */
async function trackScripts(page) {
  const client = await page.createCDPSession();
  await client.send("Network.enable");
  const urls = new Set();
  client.on("Network.requestWillBeSent", ({ request }) => {
    if (request.url.startsWith(baseUrl) && /\.js($|\?)/.test(request.url)) urls.add(request.url);
  });
  return urls;
}

/** Размер считается отдельно: mock-сервер работает через service worker и скрывает его от браузера. */
async function sizeOf(urls) {
  const files = await Promise.all(
    [...urls]
      .filter((url) => !url.endsWith("/mockServiceWorker.js"))
      .map(async (url) => Buffer.from(await (await fetch(url)).arrayBuffer())),
  );
  const kilobytes = (sizes) => Math.round(sizes.reduce((sum, size) => sum + size, 0) / 1024);
  return {
    files: files.length,
    gzipKb: kilobytes(files.map((file) => gzipSync(file).length)),
    sizeKb: kilobytes(files.map((file) => file.length)),
  };
}

async function runLighthouse(page, url, name) {
  const { default: lighthouse, generateReport } = await import("lighthouse");
  const runs = [];
  for (let run = 0; run < LIGHTHOUSE_RUNS; run += 1) {
    const { lhr } = await lighthouse(
      url,
      { onlyCategories: ["performance"], disableStorageReset: true, logLevel: "error" },
      undefined,
      page,
    );
    runs.push(lhr);
  }
  const score = (lhr) => Math.round(lhr.categories.performance.score * 100);
  const middle = runs.toSorted((a, b) => score(a) - score(b))[Math.floor(runs.length / 2)];
  await writeFile(output.replace(/\.json$/, `-${name}.html`), generateReport(middle, "html"));
  const value = (id) => Math.round(median(runs.map((lhr) => lhr.audits[id].numericValue)));
  return {
    finalUrl: middle.finalDisplayedUrl,
    score: score(middle),
    scoreRuns: runs.map(score),
    fcpMs: value("first-contentful-paint"),
    lcpMs: value("largest-contentful-paint"),
    tbtMs: value("total-blocking-time"),
    speedIndexMs: value("speed-index"),
    domElements: middle.audits["dom-size-insight"]?.details?.debugData?.totalElements ?? null,
  };
}

async function measureLoad(page) {
  const urls = await trackScripts(page);
  await page.goto(baseUrl, { waitUntil: "networkidle0" });
  const js = { "Форма входа": await sizeOf(urls) };

  await logIn(page);
  for (const [name, path, ready] of [
    ["Мониторинг", "/", '[aria-label="События"] button'],
    ["Журнал", "/journal", `${JOURNAL} tbody tr:nth-child(5), ${JOURNAL} [role=row]:nth-child(5)`],
    ["Метрики", "/metrics", "caption"],
  ]) {
    urls.clear();
    await page.goto(baseUrl + path, { waitUntil: "load" });
    await page.waitForSelector(ready);
    await sleep(1000);
    js[name] = await sizeOf(urls);
  }
  return js;
}

async function measureActions(page) {
  await logIn(page);
  await openJournal(page);
  const measured = await measureScenarios(page);
  const client = await page.createCDPSession();
  await client.send("HeapProfiler.collectGarbage");
  const { JSHeapUsedSize } = await page.metrics();
  return {
    actions: Object.fromEntries(
      Object.entries(measured).map(([name, { eventMs, eventRuns }]) => [name, { eventMs, eventRuns }]),
    ),
    memoryMb: Math.round((JSHeapUsedSize / 1024 / 1024) * 10) / 10,
    tableElements: await page.$eval(JOURNAL, (table) => table.querySelectorAll("*").length),
  };
}

async function measureLighthouse(page) {
  // Форму входа видит только тот, кто не вошёл, поэтому она измеряется первой.
  const login = await runLighthouse(page, `${baseUrl}/`, "login");
  await logIn(page);
  return { "Форма входа": login, "Журнал": await runLighthouse(page, `${baseUrl}/journal`, "journal") };
}

const modes = {
  render: measureRender,
  actions: measureActions,
  load: measureLoad,
  lighthouse: measureLighthouse,
};

if (!modes[mode] || !baseUrl || !output) {
  console.error(
    `Запуск: node performance/measure.mjs <${Object.keys(modes).join("|")}> <адрес> <файл.json>`,
  );
  process.exit(1);
}

await mkdir(dirname(output), { recursive: true });
const browser = await puppeteer.launch({
  executablePath: chromePath,
  headless: true,
  defaultViewport: { width: 1440, height: 900 },
});
try {
  const page = await browser.newPage();
  page.on("pageerror", (error) => console.error("Ошибка в странице:", error));
  await page.evaluateOnNewDocument(installProbe);
  const result = await modes[mode](page);
  await writeFile(output, `${JSON.stringify(result, null, 2)}\n`);
  console.log(JSON.stringify(result));
} finally {
  await browser.close();
}
