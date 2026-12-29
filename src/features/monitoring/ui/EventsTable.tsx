import Chip from "@mui/material/Chip";
import LinearProgress from "@mui/material/LinearProgress";
import Skeleton from "@mui/material/Skeleton";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TablePagination from "@mui/material/TablePagination";
import TableRow from "@mui/material/TableRow";
import type { Camera, Detection, EventPage } from "@/shared/api/types";
import { alarmLabels, getObjectLabel } from "@/shared/lib/eventLabels";
import { formatDateTime, formatPercent } from "@/shared/lib/format";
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

const describeDetections = (detections: Detection[]) =>
  detections
    .map(({ label, confidence }) => `${getObjectLabel(label)} ${formatPercent(confidence)}`)
    .join(", ") || "нет";

export function EventsTable({
  page,
  cameras,
  isLoading,
  selectedId,
  onSelect,
  onPageChange,
}: EventsTableProps) {
  const cameraNames = new Map(cameras.map(({ id, name }) => [id, name]));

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
              <TableRow
                key={event.id}
                hover
                selected={event.id === selectedId}
                className={styles.row}
                onClick={() => onSelect(event.id)}
              >
                <TableCell>
                  <button
                    type="button"
                    className={styles.select}
                    aria-pressed={event.id === selectedId}
                  >
                    {formatDateTime(event.captured_at)}
                  </button>
                </TableCell>
                <TableCell>{cameraNames.get(event.camera_id) ?? event.camera_id}</TableCell>
                <TableCell>{describeDetections(event.edge.detections)}</TableCell>
                <TableCell>
                  <div className={styles.chips}>
                    {event.alarm && (
                      <Chip
                        size="small"
                        color={event.alarm.status === "new" ? "error" : "default"}
                        label={alarmLabels[event.alarm.status]}
                      />
                    )}
                    {event.is_uncertain && (
                      <Chip size="small" variant="outlined" label="Сомнительное" />
                    )}
                  </div>
                </TableCell>
              </TableRow>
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
}
