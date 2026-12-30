"use client";

import { lazy, Suspense, useCallback } from "react";
import Skeleton from "@mui/material/Skeleton";
import { useSelector } from "react-redux";
import type { Camera } from "@/shared/api/types";
import { useAppDispatch } from "@/shared/store/useAppDispatch";
import { LoadError } from "@/shared/ui/LoadError";
import { Panel } from "@/shared/ui/Panel";
import { useEventDetails } from "../hooks/useEventDetails";
import { useEventsFeed } from "../hooks/useEventsFeed";
import {
  eventSelected,
  filtersChanged,
  filtersReset,
  pageChanged,
  selectFilters,
  type EventFilters as Filters,
} from "../model/monitoringSlice";
import { EventFilters } from "./EventFilters";
import { EventsTable } from "./EventsTable";
import styles from "./MonitoringContainer.module.css";

/** Кадр и рамки нужны только после выбора события. */
const EventDetails = lazy(() =>
  import("./EventDetails").then((module) => ({ default: module.EventDetails })),
);

// Новый пустой массив при каждой отрисовке отменял бы memo у таблицы и фильтров.
const NO_CAMERAS: Camera[] = [];

/** Связывает хранилище и загрузку данных с компонентами, которые только отображают. */
export function MonitoringContainer() {
  const dispatch = useAppDispatch();
  const filters = useSelector(selectFilters);
  const { events, cameras, retry } = useEventsFeed();
  const { selectedId, details, retry: retryDetails } = useEventDetails();

  const changeFilters = useCallback(
    (change: Partial<Filters>) => dispatch(filtersChanged(change)),
    [dispatch],
  );
  const resetFilters = useCallback(() => dispatch(filtersReset()), [dispatch]);
  const selectEvent = useCallback((id: string) => dispatch(eventSelected(id)), [dispatch]);
  const changePage = useCallback((page: number) => dispatch(pageChanged(page)), [dispatch]);

  return (
    <div className={styles.layout}>
      <Panel title="Лента событий">
        <EventFilters
          filters={filters}
          cameras={cameras.data ?? NO_CAMERAS}
          onChange={changeFilters}
          onReset={resetFilters}
        />
        {events.error && <LoadError message={events.error.message} onRetry={retry} />}
        {(events.data || !events.error) && (
          <EventsTable
            page={events.data}
            cameras={cameras.data ?? NO_CAMERAS}
            isLoading={events.status === "loading" || events.status === "idle"}
            selectedId={selectedId}
            onSelect={selectEvent}
            onPageChange={changePage}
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
          <Suspense fallback={<Skeleton variant="rounded" height={320} />}>
            <EventDetails event={details.data} />
          </Suspense>
        )}
      </Panel>
    </div>
  );
}
