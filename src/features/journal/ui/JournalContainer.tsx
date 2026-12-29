"use client";

import { useState } from "react";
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
} from "../model/journalView";
import styles from "./JournalContainer.module.css";
import { JournalFilters } from "./JournalFilters";
import { JournalSummary } from "./JournalSummary";
import { JournalTable } from "./JournalTable";

// Начальная версия для второго ассаймента: без мемоизации и виртуализации, чтобы было с чем сравнивать.
export function JournalContainer() {
  const { journal, reload } = useJournal();
  const [filters, setFilters] = useState<Filters>({ search: "", cameraId: "", kind: "all" });
  const [sort, setSort] = useState<JournalSort>({ key: "time", direction: "desc" });

  const { data, error } = journal;
  const rows = data
    ? sortRows(filterRows(buildRows(data.items, data.cameras), filters), sort)
    : [];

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
            onChange={(change) => setFilters({ ...filters, ...change })}
            onReload={reload}
          />
          <JournalSummary summary={summarizeRows(rows)} />
          <JournalTable
            rows={rows}
            sort={sort}
            onSort={(key) =>
              setSort({
                key,
                direction: sort.key === key && sort.direction === "desc" ? "asc" : "desc",
              })
            }
          />
        </div>
      )}
    </Panel>
  );
}
