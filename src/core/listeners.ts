import {
  createListenerMiddleware,
  isAnyOf,
  isRejectedWithValue,
  type Dispatch,
  type Middleware,
  type UnknownAction,
} from "@reduxjs/toolkit";
import { loggedIn, loggedOut, sessionExpired } from "@/features/auth";
import { loadEvents } from "@/features/monitoring";
import { notified } from "@/features/notifications";
import { selectSettings, settingsChanged, type settingsSlice } from "@/features/settings";
import { UNAUTHORIZED, type ApiFailure } from "@/shared/api/client";
import { removeStorage, writeStorage } from "@/shared/lib/storage";
import { SESSION_KEY, SETTINGS_KEY } from "./storageKeys";

type SettingsRootState = { settings: ReturnType<typeof settingsSlice.reducer> };

/** Связи между модулями. Сами модули друг о друге не знают. */
function createListeners() {
  const listeners = createListenerMiddleware<SettingsRootState>();

  // Ошибка запроса из любого модуля становится уведомлением.
  listeners.startListening({
    matcher: isRejectedWithValue,
    effect: ({ payload }, { dispatch }) => {
      const { code, message } = payload as ApiFailure;
      // О завершённом сеансе сообщает форма входа.
      if (code === UNAUTHORIZED) return;
      dispatch(notified({ kind: "error", title: "Не удалось загрузить данные", text: message }));
    },
  });

  // Тревоги, пришедшие после первой загрузки ленты, становятся уведомлениями.
  let lastReceivedAt: number | null = null;
  listeners.startListening({
    actionCreator: loadEvents.fulfilled,
    effect: ({ payload }, { dispatch }) => {
      const since = lastReceivedAt;
      const receivedTimes = payload.items.map((event) => Date.parse(event.received_at));
      lastReceivedAt = Math.max(since ?? 0, ...receivedTimes);
      if (since === null) return;

      const alarms = payload.items.filter(
        (event) => event.alarm?.status === "new" && Date.parse(event.received_at) > since,
      );
      if (alarms.length === 0) return;
      dispatch(
        notified({
          kind: "alarm",
          title: "Новая тревога",
          text: alarms.length === 1 ? `Событие ${alarms[0].id}` : `Событий: ${alarms.length}`,
        }),
      );
    },
  });

  // sessionStorage: сеанс переживает обновление страницы и заканчивается вместе со вкладкой.
  listeners.startListening({
    actionCreator: loggedIn,
    effect: ({ payload }) => writeStorage(SESSION_KEY, payload, "session"),
  });
  listeners.startListening({
    matcher: isAnyOf(loggedOut, sessionExpired),
    effect: () => {
      lastReceivedAt = null;
      removeStorage(SESSION_KEY, "session");
    },
  });

  listeners.startListening({
    actionCreator: settingsChanged,
    effect: (_, { getState }) => writeStorage(SETTINGS_KEY, selectSettings(getState())),
  });

  return listeners;
}

/**
 * Слушатели создаются при первом действии, а не вместе со store: при создании RTK вызывает
 * Math.random(), а Next.js не разрешает это во время сборки статической страницы.
 */
export const listenersMiddleware: Middleware<object, SettingsRootState, Dispatch<UnknownAction>> =
  (store) => (next) => {
    let handle: ((action: unknown) => unknown) | undefined;
    return (action) => {
      handle ??= createListeners().middleware(store)(next);
      return handle(action);
    };
  };
