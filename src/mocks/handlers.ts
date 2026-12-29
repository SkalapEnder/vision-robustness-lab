import { delay, http, HttpResponse } from "msw";
import type { ApiFailure } from "@/shared/api/client";
import type { EventJournal, EventPage, LoginRequest } from "@/shared/api/types";
import { createEventStore } from "./events";
import { isMockFailureEnabled } from "./failure";
import { renderFrame } from "./frame";
import { createRobustnessReport } from "./robustness";
import type { MockServer } from "./servers";
import { createSession, isAuthorized, revokeSession } from "./sessions";

const RESPONSE_DELAY_MS = 400;

const failure = (status: number, code: string, message: string) =>
  HttpResponse.json<ApiFailure>({ code, message }, { status });

const readInteger = (value: string | null, fallback: number, max: number) => {
  const number = Number(value);
  return Number.isInteger(number) && number >= 1 ? Math.min(number, max) : fallback;
};

export function createHandlers(server: MockServer) {
  const path = (value: string) => `${server.url}${value}`;
  const events = createEventStore(server.cameras, server.seed);

  return [
    // Общая задержка и сбой по требованию. Если обработчик ничего не вернул, запрос идёт дальше по списку.
    http.get(path("/*"), async () => {
      await delay(RESPONSE_DELAY_MS);
      if (isMockFailureEnabled()) {
        return failure(503, "unavailable", "Сервер временно недоступен (сбой включён в настройках)");
      }
    }),

    http.get(path("/health"), () => HttpResponse.json({ status: "ok" })),

    http.post(path("/auth/login"), async ({ request }) => {
      await delay(RESPONSE_DELAY_MS);
      const { login, password } = (await request.json()) as LoginRequest;
      const account = server.accounts.find(
        (item) => item.user.login === login && item.password === password,
      );
      return account
        ? HttpResponse.json(createSession(server, account.user))
        : failure(401, "invalid_credentials", "Неверный логин или пароль");
    }),
    http.post(path("/auth/logout"), ({ request }) => {
      revokeSession(request);
      return new HttpResponse(null, { status: 204 });
    }),

    // Всё, что описано ниже, доступно только после входа.
    http.get(path("/*"), ({ request }) => {
      if (!isAuthorized(request, server)) return failure(401, "unauthorized", "Нужно войти");
    }),

    http.get(path("/cameras"), () => HttpResponse.json(server.cameras)),

    http.get(path("/events"), ({ request }) => {
      const query = new URL(request.url).searchParams;
      const page = readInteger(query.get("page"), 1, Number.MAX_SAFE_INTEGER);
      const size = readInteger(query.get("size"), 25, 100);
      const found = events.findEvents({
        cameraId: query.get("camera_id"),
        from: query.get("from"),
        to: query.get("to"),
        onlyUncertain: query.get("only_uncertain") === "true",
      });
      return HttpResponse.json<EventPage>({
        items: found.slice((page - 1) * size, page * size),
        total: found.length,
        page,
        size,
      });
    }),

    http.get(path("/journal"), ({ request }) => {
      const limit = readInteger(new URL(request.url).searchParams.get("limit"), 10_000, 10_000);
      const found = events.findEvents({ cameraId: null, from: null, to: null, onlyUncertain: false });
      return HttpResponse.json<EventJournal>({ items: found.slice(0, limit), total: found.length });
    }),

    http.get(path("/events/:id"), ({ params }) => {
      const event = events.findEvent(String(params.id));
      return event ? HttpResponse.json(event) : failure(404, "not_found", "Событие не найдено");
    }),

    http.get(path("/frames/:id"), ({ params }) => {
      const found = events.findByFrame(String(params.id));
      if (!found) return failure(404, "not_found", "Кадр не найден");
      return new HttpResponse(renderFrame(found.event, found.distortion), {
        headers: { "Content-Type": "image/svg+xml" },
      });
    }),

    http.get(path("/metrics/summary"), () => HttpResponse.json(events.summarizeEvents())),
    http.get(path("/metrics/robustness"), () => HttpResponse.json(createRobustnessReport())),
  ];
}
