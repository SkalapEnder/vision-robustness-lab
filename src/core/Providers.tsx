"use client";

import { useEffect, useState, type ReactNode } from "react";
import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";
import { Provider as StoreProvider, useSelector } from "react-redux";
import { parseSession, sessionRestored } from "@/features/auth";
import { parseSettings, selectSettings, settingsRestored } from "@/features/settings";
import { ApiProvider } from "@/shared/api/ApiContext";
import { readStorage } from "@/shared/lib/storage";
import { PreferencesProvider } from "@/shared/preferences/PreferencesContext";
import { createServices } from "./services";
import { SESSION_KEY, SETTINGS_KEY } from "./storageKeys";
import { theme } from "./theme";

export function Providers({ children }: { children: ReactNode }) {
  const [{ api, store, initialState }] = useState(createServices);

  useEffect(() => {
    // Хранилище есть только в браузере, поэтому сервер рисует настройки по умолчанию и не знает о сеансе.
    store.dispatch(settingsRestored(parseSettings(readStorage(SETTINGS_KEY))));
    store.dispatch(sessionRestored(parseSession(readStorage(SESSION_KEY, "session"))));
  }, [store]);

  return (
    // Страница гидратируется позже layout, когда сеанс уже восстановлен. С serverState она сначала
    // повторяет HTML сервера и только потом переходит к текущему состоянию.
    <StoreProvider store={store} serverState={initialState}>
      <ApiProvider value={api}>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <SettingsPreferences>{children}</SettingsPreferences>
        </ThemeProvider>
      </ApiProvider>
    </StoreProvider>
  );
}

/** Подставляет настройки из модуля settings в интерфейс, который видят остальные модули. */
function SettingsPreferences({ children }: { children: ReactNode }) {
  return <PreferencesProvider value={useSelector(selectSettings)}>{children}</PreferencesProvider>;
}
