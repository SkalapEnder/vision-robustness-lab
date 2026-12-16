import { env } from "./env";

export interface ApiServer {
  id: string;
  name: string;
  url: string;
}

/** Адреса в зоне .test не существуют: запросы к ним перехватывает mock-сервер в браузере. */
export const demoServers = [
  { id: "parking", name: "Парковка (демо)", url: "https://parking.vrl.test" },
  { id: "warehouse", name: "Склад (демо)", url: "https://warehouse.vrl.test" },
] as const satisfies ApiServer[];

const parseServers = (value: string): ApiServer[] =>
  value
    .split(",")
    .map((address) => address.trim())
    .filter(Boolean)
    .map((url) => ({ id: url, name: new URL(url).host, url }));


export const servers: readonly ApiServer[] =
  env.apiMode === "mock" ? demoServers : parseServers(env.apiUrl);
