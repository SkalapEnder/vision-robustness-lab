import type { ApiFailure } from "../api/client";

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

export function startLoading<T>(resource: Resource<T>, requestId: string) {
  resource.status = "loading";
  resource.requestId = requestId;
}

/** Ответ на устаревший запрос игнорируется: побеждает последний отправленный, а не последний пришедший. */
export function finishLoading<T>(resource: Resource<T>, requestId: string, data: T) {
  if (resource.requestId !== requestId) return;
  resource.status = "succeeded";
  resource.data = data;
  resource.error = null;
  resource.requestId = null;
}

/** Без error запрос считается отменённым. */
export function stopLoading<T>(
  resource: Resource<T>,
  requestId: string,
  error: ApiFailure | undefined,
) {
  if (resource.requestId !== requestId) return;
  resource.requestId = null;
  if (error) {
    resource.status = "failed";
    resource.error = error;
  } else {
    resource.status = resource.data === null ? "idle" : "succeeded";
  }
}
