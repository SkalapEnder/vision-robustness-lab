import { memo, useMemo } from "react";
import LinearProgress from "@mui/material/LinearProgress";
import Skeleton from "@mui/material/Skeleton";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TablePagination from "@mui/material/TablePagination";
import TableRow from "@mui/material/TableRow";
import type { Camera, EventPage } from "@/shared/api/types";
import { EventRow } from "./EventRow";
import styles from "./EventsTable.module.css";

interface EventsTableProps {
  page: EventPage | null;
  cameras: Camera[];
  isLoading: boolean;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onPageChange: (page: number) => void;
}

const COLUMNS = ["Время", "Камера", "Объекты", "Состояние"];
const SKELETON_ROWS = 8;

export const EventsTable = memo(function EventsTable({
  page,
  cameras,
  isLoading,
  selectedId,
  onSelect,
  onPageChange,
}: EventsTableProps) {
  const cameraNames = useMemo(
    () => new Map(cameras.map(({ id, name }) => [id, name])),
    [cameras],
  );

  return (
    <div aria-busy={isLoading}>
      <div className={styles.progress}>
        {isLoading && page && <LinearProgress aria-label="Обновление ленты" />}
      </div>
      <TableContainer className={styles.container}>
        <Table size="small" stickyHeader aria-label="События">
          <TableHead>
            <TableRow>
              {COLUMNS.map((column) => (
                <TableCell key={column}>{column}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {!page &&
              Array.from({ length: SKELETON_ROWS }, (_, row) => (
                <TableRow key={row}>
                  {COLUMNS.map((column) => (
                    <TableCell key={column}>
                      <Skeleton />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            {page?.items.length === 0 && (
              <TableRow>
                <TableCell colSpan={COLUMNS.length}>По этим фильтрам событий нет.</TableCell>
              </TableRow>
            )}
            {page?.items.map((event) => (
              <EventRow
                key={event.id}
                event={event}
                camera={cameraNames.get(event.camera_id) ?? event.camera_id}
                isSelected={event.id === selectedId}
                onSelect={onSelect}
              />
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      {page && (
        <TablePagination
          component="div"
          count={page.total}
          page={page.page - 1}
          rowsPerPage={page.size}
          rowsPerPageOptions={[]}
          labelDisplayedRows={({ from, to, count }) => `${from}–${to} из ${count}`}
          getItemAriaLabel={(type) =>
            type === "next" ? "Следующая страница" : "Предыдущая страница"
          }
          onPageChange={(_, index) => onPageChange(index + 1)}
        />
      )}
    </div>
  );
});
