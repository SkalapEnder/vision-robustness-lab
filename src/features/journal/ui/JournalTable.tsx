import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TableSortLabel from "@mui/material/TableSortLabel";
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

export function JournalTable({ rows, sort, onSort }: JournalTableProps) {
  return (
    <TableContainer className={styles.container}>
      <Table size="small" stickyHeader aria-label="Журнал событий">
        <TableHead>
          <TableRow>
            {columns.map(({ label, sortKey }) => (
              <TableCell
                key={label}
                sortDirection={sortKey === sort.key ? sort.direction : false}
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
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.length === 0 && (
            <TableRow>
              <TableCell colSpan={columns.length}>Ничего не найдено.</TableCell>
            </TableRow>
          )}
          {rows.map((row) => (
            <JournalRow key={row.id} row={row} />
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
