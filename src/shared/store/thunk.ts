import {
  createAsyncThunk,
  type ThunkDispatch,
  type UnknownAction,
} from "@reduxjs/toolkit";
import { ApiRequestError, type ApiClient, type ApiFailure } from "../api/client";

/** Зависимости, которые core передаёт во все thunk через extraArgument. */
export interface ThunkServices {
  api: ApiClient;
}

export interface ApiThunkConfig {
  extra: ThunkServices;
  rejectValue: ApiFailure;
}

const createTypedThunk = createAsyncThunk.withTypes<ApiThunkConfig>();

/**
 * Thunk для запроса к API. Ошибки сервера попадают в rejectWithValue,
 * отменённые запросы остаются обычным rejected и ошибкой не считаются.
 */
export function createApiThunk<Result, Arg = void>(
  type: string,
  load: (api: ApiClient, arg: Arg, signal: AbortSignal) => Promise<Result>,
) {
  return createTypedThunk<Result, Arg>(type, async (arg, { extra, signal, rejectWithValue }) => {
    try {
      return await load(extra.api, arg, signal);
    } catch (error) {
      if (error instanceof ApiRequestError) {
        return rejectWithValue({ code: error.code, message: error.message });
      }
      throw error;
    }
  });
}

export type AppDispatch = ThunkDispatch<unknown, ThunkServices, UnknownAction>;
