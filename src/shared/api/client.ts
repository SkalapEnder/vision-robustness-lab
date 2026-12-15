export interface ApiFailure {
  code: string;
  message: string;
}

export class ApiRequestError extends Error implements ApiFailure {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "ApiRequestError";
  }
}

type QueryValue = string | number | boolean | undefined;

export interface ApiClient {
  get<T>(
    path: string,
    options?: { query?: Record<string, QueryValue>; signal?: AbortSignal },
  ): Promise<T>;
  url(path: string): string;
}

interface ApiClientOptions {
  baseUrl: string;
  /** Выполняется перед каждым запросом. Так mock-сервер успевает запуститься до первого обращения. */
  prepare?: () => Promise<void>;
}

async function readFailure(response: Response): Promise<ApiRequestError> {
  const body: unknown = await response.json().catch(() => null);
  if (body && typeof body === "object" && "code" in body && "message" in body) {
    return new ApiRequestError(String(body.code), String(body.message));
  }
  return new ApiRequestError(
    `http_${response.status}`,
    `Сервер вернул ошибку ${response.status}`,
  );
}

export function createApiClient({ baseUrl, prepare }: ApiClientOptions): ApiClient {
  const url = (path: string) => `${baseUrl.replace(/\/$/, "")}${path}`;

  return {
    url,
    async get<T>(
      path: string,
      { query = {}, signal }: { query?: Record<string, QueryValue>; signal?: AbortSignal } = {},
    ) {
      await prepare?.();

      const params = new URLSearchParams();
      for (const [key, value] of Object.entries(query)) {
        if (value !== undefined) params.set(key, String(value));
      }
      const search = params.size > 0 ? `?${params}` : "";

      let response: Response;
      try {
        response = await fetch(url(path) + search, { signal });
      } catch (error) {
        if (signal?.aborted) throw error;
        throw new ApiRequestError("network", "Нет связи с сервером");
      }
      if (!response.ok) throw await readFailure(response);
      return (await response.json()) as T;
    },
  };
}
