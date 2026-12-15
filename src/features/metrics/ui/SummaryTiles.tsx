import Skeleton from "@mui/material/Skeleton";
import type { MetricsSummary } from "@/shared/api/types";
import { formatInteger, formatPercent } from "@/shared/lib/format";
import styles from "./SummaryTiles.module.css";

const tiles: { label: string; hint: string; read: (summary: MetricsSummary) => string }[] = [
  {
    label: "Задержка на камере",
    hint: "среднее время сжатой модели",
    read: (summary) => `${formatInteger(summary.edge_latency_ms)} мс`,
  },
  {
    label: "Задержка на сервере",
    hint: "среднее время полной модели",
    read: (summary) => `${formatInteger(summary.cloud_latency_ms)} мс`,
  },
  {
    label: "Сомнительные события",
    hint: "доля от всех событий",
    read: (summary) => formatPercent(summary.uncertain_share),
  },
  {
    label: "Совпадение моделей",
    hint: "доля перепроверенных событий",
    read: (summary) => formatPercent(summary.agreement_share),
  },
];

export function SummaryTiles({ summary }: { summary: MetricsSummary | null }) {
  return (
    <dl className={styles.tiles}>
      {tiles.map(({ label, hint, read }) => (
        <div key={label} className={styles.tile}>
          <dt className={styles.label}>{label}</dt>
          <dd className={styles.value}>{summary ? read(summary) : <Skeleton width="60%" />}</dd>
          <dd className={styles.hint}>{hint}</dd>
        </div>
      ))}
    </dl>
  );
}
