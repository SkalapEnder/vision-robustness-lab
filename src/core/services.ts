import { selectSession, sessionExpired } from "@/features/auth";
import { ApiRequestError, createApiClient, type ApiClient } from "@/shared/api/client";
import { env } from "@/shared/config/env";
import { createStore } from "./store";

let mockServer: Promise<void> | undefined;

/** Mock-сервер загружается отдельным файлом и только при первом запросе. */
async function prepareMockServer() {
  // msw/browser нельзя собрать для сервера. По этой проверке сборщик убирает импорт из серверного кода.
  if (typeof window === "undefined") return;
  mockServer ??= import("@/mocks/browser").then(({ startMockServer }) => startMockServer());
  try {
    await mockServer;
  } catch {
    // Следующий запрос попробует запустить сервер заново.
    mockServer = undefined;
    throw new ApiRequestError(
      "mock_unavailable",
      "Не удалось запустить демо-сервер. Возможно, браузер запрещает service worker.",
    );
  }
}

/** Клиент берёт адрес и токен из store, а store передаёт клиент в thunk, поэтому создаются они вместе. */
export function createServices() {
  const api: ApiClient = createApiClient({
    prepare: env.apiMode === "mock" ? prepareMockServer : undefined,
    getConnection: () => {
      const session = selectSession(store.getState());
      return session && { baseUrl: session.server.url, token: session.token };
    },
    onUnauthorized: (token) => {
      // Запоздалый отказ по старому токену не должен завершить новый сеанс.
      if (selectSession(store.getState())?.token === token) store.dispatch(sessionExpired());
    },
  });
  const store = createStore({ api });

  return { api, store, initialState: store.getState() };
}
