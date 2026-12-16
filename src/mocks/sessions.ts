import type { LoginResponse, User } from "@/shared/api/types";
import { readStorage, writeStorage } from "@/shared/lib/storage";
import type { MockServer } from "./servers";

const SESSION_MS = 8 * 60 * 60 * 1000;
const ENDED_AT_KEY = "vrl:mock-sessions-ended-at";

const revoked = new Set<string>();

/** Создать сессионный демо-токен. Подписи нет. */
export function createSession(server: MockServer, user: User): LoginResponse {
  const issuedAt = Date.now();
  return {
    access_token: ["demo", server.id, user.id, issuedAt].join("."),
    expires_at: new Date(issuedAt + SESSION_MS).toISOString(),
    user,
  };
}

const readToken = (request: Request) =>
  request.headers.get("Authorization")?.replace(/^Bearer /, "") ?? "";

/** Токен действует только на том сервере, который его выдал. */
export function isAuthorized(request: Request, server: MockServer): boolean {
  const token = readToken(request);
  const [, serverId, userId, issued] = token.split(".");
  const issuedAt = Number(issued);
  const endedAt = Number(readStorage(ENDED_AT_KEY) ?? 0);

  return (
    serverId === server.id &&
    server.accounts.some(({ user }) => user.id === userId) &&
    issuedAt > endedAt &&
    Date.now() < issuedAt + SESSION_MS &&
    !revoked.has(token)
  );
}

export const revokeSession = (request: Request) => void revoked.add(readToken(request));

/** Все выданные токены перестают действовать, как если бы сеансы завершил администратор сервера. */
export const endAllSessions = () => writeStorage(ENDED_AT_KEY, Date.now());
