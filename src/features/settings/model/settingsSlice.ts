import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export const eventsPerPageOptions = [10, 25, 50, 100] as const;
/** 0 означает, что автообновление выключено. */
export const refreshOptions = [0, 10, 30, 60] as const;

export interface Settings {
  eventsPerPage: number;
  refreshSeconds: number;
}

const initialState: Settings = { eventsPerPage: 25, refreshSeconds: 10 };

export const settingsSlice = createSlice({
  name: "settings",
  initialState,
  reducers: {
    settingsChanged(state, { payload }: PayloadAction<Partial<Settings>>) {
      Object.assign(state, payload);
    },
    settingsRestored(state, { payload }: PayloadAction<Partial<Settings>>) {
      Object.assign(state, payload);
    },
  },
  selectors: {
    selectSettings: (state) => state,
  },
});

/** Сохранённые данные мог изменить пользователь или старая версия, поэтому берём только известные значения. */
export function parseSettings(value: unknown): Partial<Settings> {
  if (!value || typeof value !== "object") return {};
  const { eventsPerPage, refreshSeconds } = value as Record<string, unknown>;
  return {
    ...(eventsPerPageOptions.some((option) => option === eventsPerPage) && {
      eventsPerPage: eventsPerPage as number,
    }),
    ...(refreshOptions.some((option) => option === refreshSeconds) && {
      refreshSeconds: refreshSeconds as number,
    }),
  };
}

export const { settingsChanged, settingsRestored } = settingsSlice.actions;
export const { selectSettings } = settingsSlice.selectors;
