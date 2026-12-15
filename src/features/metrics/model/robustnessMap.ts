import type { Distortion, RobustnessReport } from "@/shared/api/types";

export const distortionLabels: Record<Distortion, string> = {
  noise: "Шум",
  blur: "Размытие",
  jpeg: "JPEG",
  fog: "Туман",
  darkness: "Темнота",
};

export const distortions = Object.keys(distortionLabels) as Distortion[];

/** Верхние границы ступеней цвета, в долях потерянной точности. Последняя ступень без границы. */
export const dropSteps = [0.1, 0.2, 0.3, 0.45] as const;

export function getDropStep(drop: number): number {
  const step = dropSteps.findIndex((limit) => drop < limit);
  return step === -1 ? dropSteps.length : step;
}

export interface RobustnessRow {
  id: string;
  name: string;
  cleanMap50: number;
  /** value = null, если для этого сочетания нет измерения. */
  cells: { distortion: Distortion; value: { map50: number; drop: number } | null }[];
}

/** Строки карты для одной силы искажения. drop показывает, какую долю точности модель потеряла. */
export function buildRobustnessRows(report: RobustnessReport, severity: number): RobustnessRow[] {
  const byKey = new Map(
    report.cells
      .filter((cell) => cell.severity === severity)
      .map((cell) => [`${cell.model_id}:${cell.distortion}`, cell.map50]),
  );

  return report.models.map(({ id, name, clean_map50 }) => ({
    id,
    name,
    cleanMap50: clean_map50,
    cells: distortions.map((distortion) => {
      const map50 = byKey.get(`${id}:${distortion}`);
      if (map50 === undefined || clean_map50 === 0) return { distortion, value: null };
      return { distortion, value: { map50, drop: Math.max(0, 1 - map50 / clean_map50) } };
    }),
  }));
}
