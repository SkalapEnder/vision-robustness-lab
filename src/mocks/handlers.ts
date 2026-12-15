import { delay, http, HttpResponse } from "msw";
import type { ApiFailure } from "@/shared/api/client";
import type { EventPage } from "@/shared/api/types";
import { cameras, findByFrame, findEvent, findEvents, summarizeEvents } from "./events";
import { isMockFailureEnabled } from "./failure";
import { renderFrame } from "./frame";
import { createRobustnessReport } from "./robustness";

const RESPONSE_DELAY_MS = 400;

const failure = (status: number, code: string, message: string) =>
  HttpResponse.json<ApiFailure>({ code, message }, { status });

const readInteger = (value: string | null, fallback: number, max: number) => {
  const number = Number(value);
  return Number.isInteger(number) && number >= 1 ? Math.min(number, max) : fallback;
};

export function createHandlers(baseUrl: string) {
  const path = (value: string) => `${baseUrl}${value}`;

  return [
    // Общая задержка и сбой по требованию. Если обработчик ничего не вернул, запрос идёт дальше по списку.
    http.get(path("/*"), async () => {
      await delay(RESPONSE_DELAY_MS);
      if (isMockFailureEnabled()) {
        return failure(503, "unavailable", "Сервер временно недоступен (сбой включён в настройках)");
      }
    }),

    http.get(path("/health"), () => HttpResponse.json({ status: "ok" })),
    http.get(path("/cameras"), () => HttpResponse.json(cameras)),

    http.get(path("/events"), ({ request }) => {
      const query = new URL(request.url).searchParams;
      const page = readInteger(query.get("page"), 1, Number.MAX_SAFE_INTEGER);
      const size = readInteger(query.get("size"), 25, 100);
      const events = findEvents({
        cameraId: query.get("camera_id"),
        from: query.get("from"),
        to: query.get("to"),
        onlyUncertain: query.get("only_uncertain") === "true",
      });
      return HttpResponse.json<EventPage>({
        items: events.slice((page - 1) * size, page * size),
        total: events.length,
        page,
        size,
      });
    }),

    http.get(path("/events/:id"), ({ params }) => {
      const event = findEvent(String(params.id));
      return event ? HttpResponse.json(event) : failure(404, "not_found", "Событие не найдено");
    }),

    http.get(path("/frames/:id"), ({ params }) => {
      const found = findByFrame(String(params.id));
      if (!found) return failure(404, "not_found", "Кадр не найден");
      return new HttpResponse(renderFrame(found.event, found.distortion), {
        headers: { "Content-Type": "image/svg+xml" },
      });
    }),

    http.get(path("/metrics/summary"), () => HttpResponse.json(summarizeEvents())),
    http.get(path("/metrics/robustness"), () => HttpResponse.json(createRobustnessReport())),
  ];
}
