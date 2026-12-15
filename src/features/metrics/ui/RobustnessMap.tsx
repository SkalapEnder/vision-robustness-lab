import { useId } from "react";
import Alert from "@mui/material/Alert";
import Slider from "@mui/material/Slider";
import Tooltip from "@mui/material/Tooltip";
import { formatPercent } from "@/shared/lib/format";
import {
  distortionLabels,
  distortions,
  dropSteps,
  getDropStep,
  type RobustnessRow,
} from "../model/robustnessMap";
import styles from "./RobustnessMap.module.css";

interface RobustnessMapProps {
  rows: RobustnessRow[];
  severity: number;
  isSynthetic: boolean;
  onSeverityChange: (severity: number) => void;
}

const severityMarks = [1, 2, 3, 4, 5].map((value) => ({ value, label: String(value) }));

const legend = [...dropSteps, null].map((limit, step) => {
  if (limit === null) return `от ${formatPercent(dropSteps[step - 1])}`;
  return step === 0
    ? `до ${formatPercent(limit)}`
    : `${formatPercent(dropSteps[step - 1])}–${formatPercent(limit)}`;
});

export function RobustnessMap({
  rows,
  severity,
  isSynthetic,
  onSeverityChange,
}: RobustnessMapProps) {
  const sliderLabelId = useId();

  return (
    <div className={styles.root}>
      {isSynthetic && (
        <Alert severity="warning">
          Синтетические данные. Числа придуманы для показа интерфейса и не описывают реальные модели.
        </Alert>
      )}

      <div className={styles.controls}>
        <span id={sliderLabelId}>Сила искажения</span>
        <Slider
          className={styles.slider}
          aria-labelledby={sliderLabelId}
          value={severity}
          min={1}
          max={5}
          step={1}
          marks={severityMarks}
          onChange={(_, value) => onSeverityChange(value as number)}
        />
      </div>

      <div className={styles.scroll}>
        <table className={styles.table}>
          <caption className={styles.caption}>
            Потеря mAP@0.5 при силе искажения {severity} из 5
          </caption>
          <thead>
            <tr>
              <th scope="col">Модель</th>
              {distortions.map((distortion) => (
                <th key={distortion} scope="col">
                  {distortionLabels[distortion]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <th scope="row">
                  {row.name}
                  <span className={styles.clean}>mAP на чистых {row.cleanMap50.toFixed(2)}</span>
                </th>
                {row.cells.map(({ distortion, value }) =>
                  value ? (
                    <Tooltip
                      key={distortion}
                      arrow
                      describeChild
                      title={`${row.name}, ${distortionLabels[distortion].toLowerCase()}: mAP ${row.cleanMap50.toFixed(2)} → ${value.map50.toFixed(2)}`}
                    >
                      <td className={styles.cell} data-step={getDropStep(value.drop)} tabIndex={0}>
                        −{formatPercent(value.drop)}
                      </td>
                    </Tooltip>
                  ) : (
                    <td key={distortion}>нет данных</td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className={styles.legend} aria-label="Шкала потери точности">
        {legend.map((label, step) => (
          <li key={label}>
            <span className={styles.swatch} data-step={step} />
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
}
