import Alert from "@mui/material/Alert";
import Skeleton from "@mui/material/Skeleton";
import type { ModelResult, MonitoringEvent } from "@/shared/api/types";
import { formatDateTime, formatInteger, formatPercent } from "@/shared/lib/format";
import { alarmLabels, getObjectLabel } from "../model/labels";
import { detectionStyles } from "./detectionStyles";
import styles from "./EventDetails.module.css";
import { FrameCanvas } from "./FrameCanvas";

interface EventDetailsProps {
  event: MonitoringEvent | null;
  frameUrl: string | null;
}

export function EventDetails({ event, frameUrl }: EventDetailsProps) {
  if (!event) return <Skeleton variant="rounded" height={320} />;

  const { edge, recheck, frame } = event;
  const full = recheck?.result ?? null;

  return (
    <div className={styles.details}>
      {frame && frameUrl ? (
        <FrameCanvas key={frame.id} frame={frame} url={frameUrl} edge={edge} full={full} />
      ) : (
        <Alert severity="info">
          Кадра нет: камера передаёт его только для сомнительных событий и тревог.
        </Alert>
      )}

      <div className={styles.results}>
        <ResultList title="Сжатая модель" source="edge" result={edge} />
        {full && <ResultList title="Полная модель" source="full" result={full} />}
      </div>
      {recheck?.status === "pending" && <Alert severity="info">Кадр ждёт перепроверки.</Alert>}
      {recheck?.status === "failed" && (
        <Alert severity="warning">Перепроверить кадр не удалось.</Alert>
      )}

      <dl className={styles.facts}>
        <dt>Снято</dt>
        <dd>{formatDateTime(event.captured_at)}</dd>
        <dt>Получено</dt>
        <dd>{formatDateTime(event.received_at)}</dd>
        {event.alarm && (
          <>
            <dt>Тревога</dt>
            <dd>{alarmLabels[event.alarm.status]}</dd>
          </>
        )}
      </dl>
    </div>
  );
}

interface ResultListProps {
  title: string;
  source: keyof typeof detectionStyles;
  result: ModelResult;
}

function ResultList({ title, source, result }: ResultListProps) {
  const { color, dash } = detectionStyles[source];

  return (
    <div>
      <h3 className={styles.resultTitle}>
        <span
          className={styles.key}
          style={{ borderTop: `3px ${dash.length > 0 ? "dashed" : "solid"} ${color}` }}
        />
        {title}
      </h3>
      <p className={styles.meta}>
        {result.model}, {formatInteger(result.inference_ms)} мс
      </p>
      <ul className={styles.list}>
        {result.detections.map(({ label, confidence }, index) => (
          <li key={index}>
            {getObjectLabel(label)} {formatPercent(confidence)}
          </li>
        ))}
        {result.detections.length === 0 && <li>Объектов нет</li>}
      </ul>
    </div>
  );
}
