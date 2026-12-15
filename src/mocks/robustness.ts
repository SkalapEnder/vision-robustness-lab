import type { Distortion, RobustnessReport } from "@/shared/api/types";
import { createRandom } from "./random";

// Числа придуманы, чтобы показать интерфейс. Выводов о реальных моделях по ним делать нельзя.

const models = [
  { id: "demo-full", name: "Полная модель (демо)", clean_map50: 0.62, sensitivity: 0.75 },
  { id: "demo-int8", name: "INT8 (демо)", clean_map50: 0.59, sensitivity: 1 },
  { id: "demo-pruned", name: "Прунинг 50% (демо)", clean_map50: 0.55, sensitivity: 1.25 },
];

/** Доля точности, которую условная модель теряет при максимальной силе искажения. */
const maxDrop: Record<Distortion, number> = {
  noise: 0.5,
  blur: 0.42,
  jpeg: 0.28,
  fog: 0.36,
  darkness: 0.46,
};

export function createRobustnessReport(): RobustnessReport {
  const random = createRandom(7);

  return {
    is_synthetic: true,
    models: models.map(({ id, name, clean_map50 }) => ({ id, name, clean_map50 })),
    cells: models.flatMap((model) =>
      (Object.keys(maxDrop) as Distortion[]).flatMap((distortion) =>
        [1, 2, 3, 4, 5].map((severity) => {
          const drop =
            maxDrop[distortion] *
            model.sensitivity *
            (severity / 5) ** 1.4 *
            random.between(0.94, 1.06);
          return {
            model_id: model.id,
            distortion,
            severity,
            map50: Number((model.clean_map50 * (1 - drop)).toFixed(3)),
          };
        }),
      ),
    ),
  };
}
