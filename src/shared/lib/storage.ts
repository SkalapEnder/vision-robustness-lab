/** local хранится постоянно и виден всем вкладкам, session живёт до закрытия вкладки. */
type StorageArea = "local" | "session";

const getArea = (area: StorageArea) => (area === "local" ? localStorage : sessionStorage);

// Хранилище может быть недоступно (приватный режим, запрет в браузере), приложение работает и без него.
export function readStorage(key: string, area: StorageArea = "local"): unknown {
  try {
    const raw = getArea(area).getItem(key);
    return raw === null ? null : JSON.parse(raw);
  } catch {
    return null;
  }
}

export function writeStorage(key: string, value: unknown, area: StorageArea = "local") {
  try {
    getArea(area).setItem(key, JSON.stringify(value));
  } catch {}
}

export function removeStorage(key: string, area: StorageArea = "local") {
  try {
    getArea(area).removeItem(key);
  } catch {}
}
