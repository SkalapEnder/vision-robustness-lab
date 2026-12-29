import { combineReducers, configureStore, isAnyOf, type UnknownAction } from "@reduxjs/toolkit";
import { authSlice, loggedOut, sessionExpired } from "@/features/auth";
import { journalSlice } from "@/features/journal";
import { metricsSlice } from "@/features/metrics";
import { monitoringSlice } from "@/features/monitoring";
import { notificationsSlice } from "@/features/notifications";
import { settingsSlice } from "@/features/settings";
import type { ThunkServices } from "@/shared/store/thunk";
import { listenersMiddleware } from "./listeners";

const appReducer = combineReducers({
  [authSlice.reducerPath]: authSlice.reducer,
  [monitoringSlice.reducerPath]: monitoringSlice.reducer,
  [journalSlice.reducerPath]: journalSlice.reducer,
  [metricsSlice.reducerPath]: metricsSlice.reducer,
  [notificationsSlice.reducerPath]: notificationsSlice.reducer,
  [settingsSlice.reducerPath]: settingsSlice.reducer,
});

export type RootState = ReturnType<typeof appReducer>;

const isSessionEnd = isAnyOf(loggedOut, sessionExpired);

/** После выхода остаются только настройки: данные одного сервера не должны попасть к другому пользователю. */
function rootReducer(state: RootState | undefined, action: UnknownAction): RootState {
  if (!state || !isSessionEnd(action)) return appReducer(state, action);
  const emptyState = appReducer(undefined, action);
  return { ...emptyState, settings: state.settings };
}

export const createStore = (services: ThunkServices) =>
  configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ thunk: { extraArgument: services } }).prepend(
        listenersMiddleware,
      ),
  });
