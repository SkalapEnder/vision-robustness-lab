import type { User } from "@/shared/api/types";
import { servers, type ApiServer } from "@/shared/config/servers";

export interface Session {
  server: ApiServer;
  token: string;
  expiresAt: string;
  user: User;
}

export const roleLabels: Record<User["role"], string> = {
  operator: "Оператор",
  researcher: "Исследователь",
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

function isUser(value: unknown): value is User {
  return (
    isRecord(value) &&
    [value.id, value.login, value.name].every((field) => typeof field === "string") &&
    typeof value.role === "string" &&
    Object.hasOwn(roleLabels, value.role)
  );
}

/** Возвращает сохранённый сеанс, если он цел, не истёк и его сервер всё ещё есть в списке. */
export function parseSession(value: unknown): Session | null {
  if (!isRecord(value) || !isRecord(value.server)) return null;
  const { token, expiresAt, user, server: savedServer } = value;
  // Адрес берём из конфигурации, а не из хранилища, чтобы токен не ушёл на посторонний сервер.
  const server = servers.find(({ id }) => id === savedServer.id);

  if (!server || typeof token !== "string" || typeof expiresAt !== "string" || !isUser(user)) {
    return null;
  }
  return Date.parse(expiresAt) > Date.now() ? { server, token, expiresAt, user } : null;
}
