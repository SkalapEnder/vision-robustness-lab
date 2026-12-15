import { combineReducers, configureStore } from "@reduxjs/toolkit";
import { metricsSlice } from "@/features/metrics";
import { monitoringSlice } from "@/features/monitoring";
import { notificationsSlice } from "@/features/notifications";
import { settingsSlice } from "@/features/settings";
import type { ThunkServices } from "@/shared/store/thunk";
import { listenersMiddleware } from "./listeners";

const rootReducer = combineReducers({
  [monitoringSlice.reducerPath]: monitoringSlice.reducer,
  [metricsSlice.reducerPath]: metricsSlice.reducer,
  [notificationsSlice.reducerPath]: notificationsSlice.reducer,
  [settingsSlice.reducerPath]: settingsSlice.reducer,
});

export type RootState = ReturnType<typeof rootReducer>;

export const createStore = (services: ThunkServices) =>
  configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ thunk: { extraArgument: services } }).prepend(
        listenersMiddleware,
      ),
  });
