import { createApiClient } from "@/shared/api/client";
import { env } from "@/shared/config/env";

let mockServer: Promise<void> | undefined;

/** Mock-сервер загружается отдельным файлом и только при первом запросе. */
async function prepareMockServer() {
  // msw/browser нельзя собрать для сервера. По этой проверке сборщик убирает импорт из серверного кода.
  if (typeof window === "undefined") return;
  mockServer ??= import("@/mocks/browser").then(({ startMockServer }) =>
    startMockServer(env.apiUrl),
  );
  await mockServer;
}

export const api = createApiClient({
  baseUrl: env.apiUrl,
  prepare: env.apiMode === "mock" ? prepareMockServer : undefined,
});
