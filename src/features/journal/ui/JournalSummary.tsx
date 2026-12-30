import { memo } from "react";
import { formatInteger, formatPercent } from "@/shared/lib/format";
import type { JournalSummary as Summary } from "../model/journalView";
import styles from "./JournalSummary.module.css";

export const JournalSummary = memo(function JournalSummary({ summary }: { summary: Summary }) {
  const items = [
    { label: "Найдено", value: formatInteger(summary.count) },
    { label: "Сомнительных", value: formatPercent(summary.uncertainShare) },
    { label: "Тревог", value: formatInteger(summary.alarmCount) },
    { label: "Задержка p95", value: `${formatInteger(summary.latencyP95)} мс` },
  ];

  return (
    <dl className={styles.summary} aria-label="Сводка по найденным событиям">
      {items.map(({ label, value }) => (
        <div key={label}>
          <dt className={styles.label}>{label}</dt>
          <dd className={styles.value}>{value}</dd>
        </div>
      ))}
    </dl>
  );
});
