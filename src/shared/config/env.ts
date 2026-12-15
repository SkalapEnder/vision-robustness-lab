// Переменные NEXT_PUBLIC_* подставляются при сборке, поэтому обращаться к ним нужно по полному имени.
export const env = {
  apiMode: process.env.NEXT_PUBLIC_API_MODE === "real" ? "real" : "mock",
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000",
} as const;
