"use client";

import { useSelector } from "react-redux";
import { useApi } from "@/shared/api/ApiContext";
import { useAppDispatch } from "@/shared/store/useAppDispatch";
import { LoadError } from "@/shared/ui/LoadError";
import { Panel } from "@/shared/ui/Panel";
import { getFrameUrl } from "../api/eventsApi";
import { useEventDetails } from "../hooks/useEventDetails";
import { useEventsFeed } from "../hooks/useEventsFeed";
import {
  eventSelected,
  filtersChanged,
  filtersReset,
  pageChanged,
  selectFilters,
} from "../model/monitoringSlice";
import { EventDetails } from "./EventDetails";
import { EventFilters } from "./EventFilters";
import { EventsTable } from "./EventsTable";
import styles from "./MonitoringContainer.module.css";

/** Связывает хранилище и загрузку данных с компонентами, которые только отображают. */
export function MonitoringContainer() {
  const api = useApi();
  const dispatch = useAppDispatch();
  const filters = useSelector(selectFilters);
  const { events, cameras, retry } = useEventsFeed();
  const { selectedId, details, retry: retryDetails } = useEventDetails();
  const frame = details.data?.frame;

  return (
    <div className={styles.layout}>
      <Panel title="Лента событий">
        <EventFilters
          filters={filters}
          cameras={cameras.data ?? []}
          onChange={(change) => dispatch(filtersChanged(change))}
          onReset={() => dispatch(filtersReset())}
        />
        {events.error && <LoadError message={events.error.message} onRetry={retry} />}
        {(events.data || !events.error) && (
          <EventsTable
            page={events.data}
            cameras={cameras.data ?? []}
            isLoading={events.status === "loading" || events.status === "idle"}
            selectedId={selectedId}
            onSelect={(id) => dispatch(eventSelected(id))}
            onPageChange={(page) => dispatch(pageChanged(page))}
          />
        )}
      </Panel>

      <Panel title="Событие">
        {!selectedId && (
          <p className={styles.hint}>
            Выберите событие в ленте, чтобы увидеть кадр и найденные объекты.
          </p>
        )}
        {selectedId && details.error && (
          <LoadError message={details.error.message} onRetry={retryDetails} />
        )}
        {selectedId && (details.data || !details.error) && (
          <EventDetails
            event={details.data}
            frameUrl={frame ? getFrameUrl(api, frame.id) : null}
          />
        )}
      </Panel>
    </div>
  );
}
