export interface ApiFailure {
  code: string;
  message: string;
}

export const UNAUTHORIZED = "unauthorized";

export class ApiRequestError extends Error implements ApiFailure {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "ApiRequestError";
  }
}

/** Сервер, к которому обращается клиент. До входа токена нет. */
export interface Connection {
  baseUrl: string;
  token: string | null;
}

type QueryValue = string | number | boolean | undefined;

interface GetOptions {
  query?: Record<string, QueryValue>;
  signal?: AbortSignal;
}

interface PostOptions {
  connection?: Connection;
  body?: unknown;
}

export interface ApiClient {
  get<T>(path: string, options?: GetOptions): Promise<T>;
  getBlob(path: string, options?: GetOptions): Promise<Blob>;
  post<T = null>(path: string, options?: PostOptions): Promise<T>;
}

interface ApiClientOptions {
  getConnection: () => Connection | null;
  /** Выполняется перед каждым запросом. Так mock-сервер успевает запуститься до первого обращения. */
  prepare?: () => Promise<void>;
  onUnauthorized?: (token: string) => void;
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

function buildUrl(baseUrl: string, path: string, query: Record<string, QueryValue> = {}) {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined) params.set(key, String(value));
  }

  const search = params.size > 0 ? `?${params}` : "";
  return `${baseUrl.replace(/\/$/, "")}${path}${search}`;
}

export function createApiClient({
  getConnection,
  prepare,
  onUnauthorized,
}: ApiClientOptions): ApiClient {

  async function send(
    path: string,
    init: RequestInit = {},
    query?: GetOptions["query"],
    connection = getConnection(),
  ): Promise<Response> {
    if (!connection) throw new ApiRequestError(UNAUTHORIZED, "Сначала войдите на сервер");
    const { baseUrl, token } = connection;
    await prepare?.();

    const headers = new Headers(init.headers);
    if (token) headers.set("Authorization", `Bearer ${token}`);

    let response: Response;

    try {
      response = await fetch(buildUrl(baseUrl, path, query), { ...init, headers });
    } catch (error) {
      if (init.signal?.aborted) throw error;
      throw new ApiRequestError("network", "Нет связи с сервером");
    }

    if (response.ok) return response;

    if (response.status === 401 && token) {
      onUnauthorized?.(token);
      throw new ApiRequestError(UNAUTHORIZED, "Сеанс завершён");
    }
    throw await readFailure(response);
  }

  return {
    async get<T>(path: string, { query, signal }: GetOptions = {}) {
      const response = await send(path, { signal }, query);
      return (await response.json()) as T;
    },

    async getBlob(path, { query, signal } = {}) {
      const response = await send(path, { signal }, query);
      return response.blob();
    },
    
    async post<T>(path: string, { connection, body }: PostOptions = {}) {
      const init: RequestInit = { method: "POST" };
      if (body !== undefined) {
        init.headers = { "Content-Type": "application/json" };
        init.body = JSON.stringify(body);
      }
      const response = await send(path, init, undefined, connection);
      return (response.status === 204 ? null : await response.json()) as T;
    },
  };
}
