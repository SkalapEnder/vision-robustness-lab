import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Session } from "./session";

interface AuthState {
  /** restoring: сохранённый сеанс ещё не прочитан, показывать вход рано. */
  status: "restoring" | "guest" | "active";
  session: Session | null;
  /** Сеанс завершил сервер, а не пользователь. */
  isExpired: boolean;
}

const initialState = { status: "restoring", session: null, isExpired: false } as AuthState;

export const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    sessionRestored: (_, { payload }: PayloadAction<Session | null>): AuthState => ({
      status: payload ? "active" : "guest",
      session: payload,
      isExpired: false,
    }),
    loggedIn: (_, { payload }: PayloadAction<Session>): AuthState => ({
      status: "active",
      session: payload,
      isExpired: false,
    }),
    loggedOut: (): AuthState => ({ status: "guest", session: null, isExpired: false }),
    sessionExpired: (): AuthState => ({ status: "guest", session: null, isExpired: true }),
  },
  selectors: {
    selectAuthStatus: (state) => state.status,
    selectSession: (state) => state.session,
    selectIsExpired: (state) => state.isExpired,
  },
});

export const { sessionRestored, loggedIn, loggedOut, sessionExpired } = authSlice.actions;
export const { selectAuthStatus, selectSession, selectIsExpired } = authSlice.selectors;
