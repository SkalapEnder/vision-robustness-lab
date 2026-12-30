"use client";

import { useCallback, useMemo, useState } from "react";
import Skeleton from "@mui/material/Skeleton";
import { formatInteger } from "@/shared/lib/format";
import { LoadError } from "@/shared/ui/LoadError";
import { Panel } from "@/shared/ui/Panel";
import { useJournal } from "../hooks/useJournal";
import {
  buildRows,
  filterRows,
  sortRows,
  summarizeRows,
  type JournalFilters as Filters,
  type JournalSort,
  type SortKey,
} from "../model/journalView";
import styles from "./JournalContainer.module.css";
import { JournalFilters } from "./JournalFilters";
import { JournalSummary } from "./JournalSummary";
import { JournalTable } from "./JournalTable";

export function JournalContainer() {
  const { journal, reload } = useJournal();
  const [filters, setFilters] = useState<Filters>({ search: "", cameraId: "", kind: "all" });
  const [sort, setSort] = useState<JournalSort>({ key: "time", direction: "desc" });

  const { data, error } = journal;
  // Каждый шаг зависит только от своих данных: поиск не запускает ни подготовку строк, ни сортировку.
  const allRows = useMemo(() => (data ? buildRows(data.items, data.cameras) : []), [data]);
  const sortedRows = useMemo(() => sortRows(allRows, sort), [allRows, sort]);
  const rows = useMemo(() => filterRows(sortedRows, filters), [sortedRows, filters]);
  const summary = useMemo(() => summarizeRows(rows), [rows]);

  // Постоянные ссылки на функции, иначе memo у дочерних компонентов не сработает.
  const changeFilters = useCallback(
    (change: Partial<Filters>) => setFilters((current) => ({ ...current, ...change })),
    [],
  );
  const changeSort = useCallback(
    (key: SortKey) =>
      setSort((current) => ({
        key,
        direction: current.key === key && current.direction === "desc" ? "asc" : "desc",
      })),
    [],
  );

  return (
    <Panel
      title="Все события"
      description={
        data &&
        `Загружено ${formatInteger(data.items.length)} из ${formatInteger(data.total)}. Новые события появятся после обновления.`
      }
    >
      {error && <LoadError message={error.message} onRetry={reload} />}
      {!data && !error && <Skeleton variant="rounded" height={480} />}
      {data && (
        <div className={styles.content}>
          <JournalFilters
            filters={filters}
            cameras={data.cameras}
            isLoading={journal.status === "loading"}
            onChange={changeFilters}
            onReload={reload}
          />
          <JournalSummary summary={summary} />
          <JournalTable rows={rows} sort={sort} onSort={changeSort} />
        </div>
      )}
    </Panel>
  );
}
