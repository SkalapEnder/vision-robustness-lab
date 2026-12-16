import type { ActionReducerMapBuilder, AsyncThunk, Draft } from "@reduxjs/toolkit";
import type { ApiFailure } from "../api/client";
import type { ApiThunkConfig } from "./thunk";

/** Состояние одного загружаемого ресурса. При повторной загрузке прежние данные сохраняются. */
export interface Resource<T> {
  status: "idle" | "loading" | "succeeded" | "failed";
  data: T | null;
  error: ApiFailure | null;
  requestId: string | null;
}

export const emptyResource = <T>(): Resource<T> => ({
  status: "idle",
  data: null,
  error: null,
  requestId: null,
});

/**
 * Связывает запрос с местом в состоянии, где лежит его результат.
 * Ответ на устаревший запрос игнорируется: побеждает последний отправленный, а не последний пришедший.
 */
export function addResource<State, Result, Arg>(
  builder: ActionReducerMapBuilder<State>,
  thunk: AsyncThunk<Result, Arg, ApiThunkConfig>,
  select: (state: Draft<State>) => Resource<Result>,
) {
  builder
    .addCase(thunk.pending, (state, { meta }) => {
      const resource = select(state);
      resource.status = "loading";
      resource.requestId = meta.requestId;
    })
    .addCase(thunk.fulfilled, (state, { meta, payload }) => {
      const resource = select(state);
      if (resource.requestId !== meta.requestId) return;
      resource.status = "succeeded";
      resource.data = payload;
      resource.error = null;
      resource.requestId = null;
    })
    .addCase(thunk.rejected, (state, { meta, payload }) => {
      const resource = select(state);
      if (resource.requestId !== meta.requestId) return;
      resource.requestId = null;
      if (payload) {
        resource.status = "failed";
        resource.error = payload;
      } else {
        // Без payload запрос был отменён, это не ошибка.
        resource.status = resource.data === null ? "idle" : "succeeded";
      }
    });
}
