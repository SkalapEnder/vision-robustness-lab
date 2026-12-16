import type { ApiClient } from "@/shared/api/client";
import type { Camera, EventPage, MonitoringEvent } from "@/shared/api/types";

export interface EventsQuery {
  cameraId: string;
  /** Значения datetime-local, то есть местное время без часового пояса. */
  from: string;
  to: string;
  onlyUncertain: boolean;
  page: number;
  size: number;
}

const toIso = (localDateTime: string) =>
  localDateTime ? new Date(localDateTime).toISOString() : undefined;

export const fetchEvents = (api: ApiClient, query: EventsQuery, signal: AbortSignal) =>
  api.get<EventPage>("/events", {
    signal,
    query: {
      camera_id: query.cameraId || undefined,
      from: toIso(query.from),
      to: toIso(query.to),
      only_uncertain: query.onlyUncertain || undefined,
      page: query.page,
      size: query.size,
    },
  });

export const fetchEvent = (api: ApiClient, id: string, signal: AbortSignal) =>
  api.get<MonitoringEvent>(`/events/${encodeURIComponent(id)}`, { signal });

export const fetchCameras = (api: ApiClient, signal: AbortSignal) =>
  api.get<Camera[]>("/cameras", { signal });

export const fetchFrame = (api: ApiClient, frameId: string, signal: AbortSignal) =>
  api.getBlob(`/frames/${encodeURIComponent(frameId)}`, { signal });
