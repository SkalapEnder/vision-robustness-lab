import type { Camera, Detection, MonitoringEvent } from "@/shared/api/types";
import { alarmLabels, getObjectLabel } from "@/shared/lib/eventLabels";
import { formatDateTime, formatPercent } from "@/shared/lib/format";

export type JournalKind = "all" | "uncertain" | "alarm";
export type SortKey = "time" | "camera" | "confidence" | "latency";

export interface JournalFilters {
  search: string;
  cameraId: string;
  kind: JournalKind;
}

export interface JournalSort {
  key: SortKey;
  direction: "asc" | "desc";
}

/** Событие, подготовленное для показа в строке таблицы. */
export interface JournalRow {
  id: string;
  cameraId: string;
  capturedAt: number;
  time: string;
  camera: string;
  objects: string;
  /** Наименьшая уверенность среди объектов, null, если объектов нет. */
  confidence: number | null;
  latencyMs: number;
  isUncertain: boolean;
  isNewAlarm: boolean;
  alarm: string | null;
  /** Весь текст строки в нижнем регистре, чтобы не собирать его при каждом поиске. */
  searchText: string;
}

export interface JournalSummary {
  count: number;
  uncertainShare: number;
  alarmCount: number;
  latencyP95: number;
}

const describeDetections = (detections: Detection[]) =>
  detections
    .map(({ label, confidence }) => `${getObjectLabel(label)} ${formatPercent(confidence)}`)
    .join(", ") || "нет";

export function buildRows(events: MonitoringEvent[], cameras: Camera[]): JournalRow[] {
  const cameraNames = new Map(cameras.map(({ id, name }) => [id, name]));

  return events.map(({ id, camera_id, captured_at, is_uncertain, edge, alarm }) => {
    const time = formatDateTime(captured_at);
    const camera = cameraNames.get(camera_id) ?? camera_id;
    const objects = describeDetections(edge.detections);
    const alarmLabel = alarm && alarmLabels[alarm.status];

    return {
      id,
      cameraId: camera_id,
      capturedAt: Date.parse(captured_at),
      time,
      camera,
      objects,
      confidence:
        edge.detections.length > 0
          ? Math.min(...edge.detections.map(({ confidence }) => confidence))
          : null,
      latencyMs: edge.inference_ms,
      isUncertain: is_uncertain,
      isNewAlarm: alarm?.status === "new",
      alarm: alarmLabel,
      searchText: `${id} ${time} ${camera} ${objects} ${alarmLabel ?? ""}`.toLowerCase(),
    };
  });
}

export function filterRows(rows: JournalRow[], { search, cameraId, kind }: JournalFilters) {
  const text = search.trim().toLowerCase();

  return rows.filter(
    (row) =>
      (!cameraId || row.cameraId === cameraId) &&
      (kind !== "uncertain" || row.isUncertain) &&
      (kind !== "alarm" || row.alarm !== null) &&
      (!text || row.searchText.includes(text)),
  );
}

// Один Collator на все сравнения быстрее, чем localeCompare, который готовит правила каждый раз.
const { compare: compareText } = new Intl.Collator("ru");

const comparators: Record<SortKey, (a: JournalRow, b: JournalRow) => number> = {
  time: (a, b) => a.capturedAt - b.capturedAt,
  camera: (a, b) => compareText(a.camera, b.camera),
  confidence: (a, b) => (a.confidence ?? 0) - (b.confidence ?? 0),
  latency: (a, b) => a.latencyMs - b.latencyMs,
};

export function sortRows(rows: JournalRow[], { key, direction }: JournalSort) {
  const compare = comparators[key];
  return rows.toSorted(direction === "asc" ? compare : (a, b) => compare(b, a));
}

export function summarizeRows(rows: JournalRow[]): JournalSummary {
  const latencies = rows.map(({ latencyMs }) => latencyMs).sort((a, b) => a - b);
  const p95Index = Math.max(0, Math.ceil(latencies.length * 0.95) - 1);

  return {
    count: rows.length,
    uncertainShare:
      rows.length === 0 ? 0 : rows.filter(({ isUncertain }) => isUncertain).length / rows.length,
    alarmCount: rows.filter(({ alarm }) => alarm !== null).length,
    latencyP95: latencies[p95Index] ?? 0,
  };
}
