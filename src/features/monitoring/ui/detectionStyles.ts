// Цвета рисуются поверх кадра и не зависят от темы. Модели различаются ещё и типом линии.
export const detectionStyles: Record<"edge" | "full", { color: string; dash: number[] }> = {
  edge: { color: "#257de0", dash: [] },
  full: { color: "#f47230", dash: [14, 8] },
};
