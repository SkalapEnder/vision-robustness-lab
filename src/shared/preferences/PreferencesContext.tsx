"use client";

import { createContext, useContext } from "react";

/**
 * Настройки, от которых зависят другие модули. Модули знают только этот интерфейс,
 * а значения подставляет core из модуля settings.
 */
export interface Preferences {
  eventsPerPage: number;
  refreshSeconds: number;
}

const PreferencesContext = createContext<Preferences | null>(null);

export const PreferencesProvider = PreferencesContext.Provider;

export function usePreferences(): Preferences {
  const preferences = useContext(PreferencesContext);
  if (!preferences) {
    throw new Error("usePreferences нужно вызывать внутри PreferencesProvider");
  }
  return preferences;
}
