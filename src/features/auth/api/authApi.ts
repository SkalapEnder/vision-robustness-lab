import type { ApiClient } from "@/shared/api/client";
import type { LoginRequest, LoginResponse } from "@/shared/api/types";
import type { ApiServer } from "@/shared/config/servers";
import type { Session } from "../model/session";

export async function logIn(
  api: ApiClient,
  server: ApiServer,
  credentials: LoginRequest,
): Promise<Session> {
  const response = await api.post<LoginResponse>("/auth/login", {
    connection: { baseUrl: server.url, token: null },
    body: credentials,
  });
  return {
    server,
    token: response.access_token,
    expiresAt: response.expires_at,
    user: response.user,
  };
}

export const logOut = (api: ApiClient, { server, token }: Session) =>
  api.post("/auth/logout", { connection: { baseUrl: server.url, token } });
