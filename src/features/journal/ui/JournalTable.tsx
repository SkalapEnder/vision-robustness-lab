import { memo, useState } from "react";
import TableSortLabel from "@mui/material/TableSortLabel";
import { List } from "react-window";
import type { JournalRow as Row, JournalSort, SortKey } from "../model/journalView";
import { JournalRow } from "./JournalRow";
import styles from "./JournalTable.module.css";

interface JournalTableProps {
  rows: Row[];
  sort: JournalSort;
  onSort: (key: SortKey) => void;
}

const columns: { label: string; sortKey?: SortKey }[] = [
  { label: "Номер" },
  { label: "Время", sortKey: "time" },
  { label: "Камера", sortKey: "camera" },
  { label: "Объекты" },
  { label: "Уверенность", sortKey: "confidence" },
  { label: "Задержка", sortKey: "latency" },
  { label: "Состояние" },
];

/** Высота строки известна заранее, поэтому её не нужно измерять при прокрутке. */
const ROW_HEIGHT = 44;
const OVERSCAN = 6;
const ariaSort = { asc: "ascending", desc: "descending" } as const;

/**
 * В DOM есть только видимые строки и небольшой запас. Обычный <table> для этого не подходит,
 * поэтому таблицу для программ чтения с экрана описывают роли и номера строк.
 */
export const JournalTable = memo(function JournalTable({ rows, sort, onSort }: JournalTableProps) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);

  return (
    <div
      ref={setContainer}
      className={styles.container}
      role="table"
      aria-label="Журнал событий"
      aria-rowcount={rows.length + 1}
      tabIndex={0}
    >
      <div role="rowgroup" className={styles.head}>
        <div role="row" aria-rowindex={1} className={styles.row}>
          {columns.map(({ label, sortKey }) => (
            <div
              key={label}
              role="columnheader"
              aria-sort={sortKey === sort.key ? ariaSort[sort.direction] : undefined}
            >
              {sortKey ? (
                <TableSortLabel
                  active={sortKey === sort.key}
                  direction={sortKey === sort.key ? sort.direction : "desc"}
                  onClick={() => onSort(sortKey)}
                >
                  {label}
                </TableSortLabel>
              ) : (
                label
              )}
            </div>
          ))}
        </div>
      </div>
      {rows.length === 0 ? (
        <p className={styles.empty}>Ничего не найдено.</p>
      ) : (
        <List
          role="rowgroup"
          className={styles.body}
          scrollElement={container}
          rowComponent={JournalRow}
          rowCount={rows.length}
          rowHeight={ROW_HEIGHT}
          rowProps={{ rows }}
          overscanCount={OVERSCAN}
        />
      )}
    </div>
  );
});
