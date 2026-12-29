import type { ApiClient } from "@/shared/api/client";
import type { Camera, EventJournal } from "@/shared/api/types";

export interface JournalData extends EventJournal {
  cameras: Camera[];
}

/** Журнал без названий камер бесполезен, поэтому оба ответа загружаются вместе. */
export async function fetchJournal(api: ApiClient, signal: AbortSignal): Promise<JournalData> {
  const [journal, cameras] = await Promise.all([
    api.get<EventJournal>("/journal", { signal }),
    api.get<Camera[]>("/cameras", { signal }),
  ]);
  return { ...journal, cameras };
}
