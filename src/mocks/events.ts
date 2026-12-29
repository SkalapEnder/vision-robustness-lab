import type {
  Camera,
  Detection,
  Distortion,
  MetricsSummary,
  MonitoringEvent,
} from "@/shared/api/types";
import { createRandom } from "./random";

// Все данные в этом файле сгенерированы. Это не результаты экспериментов.

interface StoredEvent {
  event: MonitoringEvent;
  distortion: Distortion | null;
}

const HISTORY_SIZE = 5000;
const HISTORY_STEP_MS = 6 * 60 * 1000;
const LIVE_STEP_MS = 20 * 1000;
const labels = ["person", "person", "car", "car", "truck", "bicycle"] as const;
const boxSize: Record<(typeof labels)[number], [number, number]> = {
  person: [0.07, 0.3],
  car: [0.24, 0.2],
  truck: [0.32, 0.34],
  bicycle: [0.12, 0.18],
};
/** Какой класс называет полная модель, если не согласна со сжатой. */
const confusedWith: Record<string, string> = {
  person: "bicycle",
  bicycle: "person",
  car: "truck",
  truck: "car",
};
const distortions: Distortion[] = ["noise", "blur", "jpeg", "fog", "darkness"];

const round = (value: number, digits = 3) => Number(value.toFixed(digits));

function createEventSource(cameras: Camera[], seed: number) {
  const random = createRandom(seed);
  let counter = 0;

  function createDetections(isUncertain: boolean): Detection[] {
    const count = random.next() < 0.65 ? 1 : 2;
    return Array.from({ length: count }, (_, index) => {
      const label = random.pick(labels);
      const [width, height] = boxSize[label];
      const left =
        count === 1 ? random.between(0.1, 0.6) : index * 0.5 + random.between(0.03, 0.15);
      return {
        label,
        confidence: round(isUncertain ? random.between(0.25, 0.5) : random.between(0.62, 0.97), 2),
        box: [left, random.between(0.4, 0.6), width, height].map((value) => round(value)),
      };
    });
  }

  function createRecheck(edge: Detection[]): MonitoringEvent["recheck"] {
    const roll = random.next();
    if (roll < 0.08) return { status: "pending", result: null };
    if (roll < 0.12) return { status: "failed", result: null };

    const detections = edge.map((detection) => ({
      ...detection,
      confidence: round(random.between(0.7, 0.96), 2),
      box: detection.box.map((value) => round(value + random.between(-0.01, 0.01))),
    }));
    if (random.next() < 0.25) {
      detections[0].label = confusedWith[detections[0].label];
    }
    return {
      status: "done",
      result: { model: "demo-full", inference_ms: round(random.between(18, 35), 1), detections },
    };
  }

  return function createEvent(capturedAt: number, forceAlarm = false): StoredEvent {
    const id = `evt_${String(++counter).padStart(5, "0")}`;
    const isUncertain = random.next() < 0.2;
    const isAlarm = forceAlarm || random.next() < 0.08;
    const detections = createDetections(isUncertain);

    return {
      distortion: isUncertain ? random.pick(distortions) : null,
      event: {
        id,
        camera_id: random.pick(cameras).id,
        captured_at: new Date(capturedAt).toISOString(),
        received_at: new Date(capturedAt + random.between(150, 900)).toISOString(),
        is_uncertain: isUncertain,
        frame:
          isUncertain || isAlarm
            ? { id: id.replace("evt", "frm"), width: 1280, height: 720 }
            : null,
        edge: {
          model: "demo-int8",
          inference_ms: round(random.between(62, 118), 1),
          detections,
        },
        recheck: isUncertain ? createRecheck(detections) : null,
        alarm: isAlarm
          ? { status: forceAlarm ? "new" : random.pick(["new", "confirmed", "rejected"] as const) }
          : null,
      },
    };
  };
}

interface EventFilter {
  cameraId: string | null;
  from: string | null;
  to: string | null;
  onlyUncertain: boolean;
}

const average = (values: number[]) =>
  values.length === 0 ? 0 : values.reduce((sum, value) => sum + value, 0) / values.length;

const labelSet = (detections: Detection[]) =>
  detections
    .map(({ label }) => label)
    .sort()
    .join();

/** События одного сервера. У каждого сервера своя история и свои камеры. */
export function createEventStore(cameras: Camera[], seed: number) {
  const createEvent = createEventSource(cameras, seed);
  const startedAt = Date.now();
  const stored: StoredEvent[] = Array.from({ length: HISTORY_SIZE }, (_, index) =>
    createEvent(startedAt - (HISTORY_SIZE - index) * HISTORY_STEP_MS),
  );
  let liveCount = 0;

  /** Пока приложение открыто, «камеры» присылают событие каждые 20 секунд, каждое второе с тревогой. */
  function addLiveEvents() {
    const due = Math.floor((Date.now() - startedAt) / LIVE_STEP_MS);
    while (liveCount < due) {
      liveCount += 1;
      stored.push(createEvent(startedAt + liveCount * LIVE_STEP_MS - 1000, liveCount % 2 === 0));
    }
  }

  function findEvents({ cameraId, from, to, onlyUncertain }: EventFilter): MonitoringEvent[] {
    addLiveEvents();
    const min = from ? Date.parse(from) : -Infinity;
    const max = to ? Date.parse(to) : Infinity;

    return stored
      .map(({ event }) => event)
      .filter((event) => {
        const capturedAt = Date.parse(event.captured_at);
        return (
          (!cameraId || event.camera_id === cameraId) &&
          (!onlyUncertain || event.is_uncertain) &&
          capturedAt >= min &&
          capturedAt <= max
        );
      })
      .reverse();
  }

  const findEvent = (id: string) => stored.find(({ event }) => event.id === id)?.event;

  const findByFrame = (frameId: string) =>
    stored.find(({ event }) => event.frame?.id === frameId);

  function summarizeEvents(): MetricsSummary {
    addLiveEvents();
    const events = stored.map(({ event }) => event);
    const rechecked = events.flatMap(({ edge, recheck }) =>
      recheck?.result ? [{ edge, full: recheck.result }] : [],
    );

    return {
      events_total: events.length,
      edge_latency_ms: round(average(events.map(({ edge }) => edge.inference_ms)), 1),
      cloud_latency_ms: round(average(rechecked.map(({ full }) => full.inference_ms)), 1),
      uncertain_share: round(average(events.map((event) => (event.is_uncertain ? 1 : 0)))),
      agreement_share: round(
        average(
          rechecked.map(({ edge, full }) =>
            labelSet(edge.detections) === labelSet(full.detections) ? 1 : 0,
          ),
        ),
      ),
    };
  }

  return { findEvents, findEvent, findByFrame, summarizeEvents };
}
