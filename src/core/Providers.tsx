"use client";

import { useEffect, useState, type ReactNode } from "react";
import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";
import { Provider as StoreProvider, useSelector } from "react-redux";
import { parseSettings, selectSettings, settingsRestored } from "@/features/settings";
import { ApiProvider } from "@/shared/api/ApiContext";
import { readStorage } from "@/shared/lib/storage";
import { PreferencesProvider } from "@/shared/preferences/PreferencesContext";
import { api } from "./api";
import { SETTINGS_KEY } from "./settingsKey";
import { createStore } from "./store";
import { theme } from "./theme";

export function Providers({ children }: { children: ReactNode }) {
  const [store] = useState(() => createStore({ api }));

  useEffect(() => {
    // localStorage есть только в браузере, поэтому сервер всегда рисует настройки по умолчанию.
    store.dispatch(settingsRestored(parseSettings(readStorage(SETTINGS_KEY))));
  }, [store]);

  return (
    <StoreProvider store={store}>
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
