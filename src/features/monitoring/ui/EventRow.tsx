import { memo } from "react";
import Chip from "@mui/material/Chip";
import TableCell from "@mui/material/TableCell";
import TableRow from "@mui/material/TableRow";
import type { Detection, MonitoringEvent } from "@/shared/api/types";
import { alarmLabels, getObjectLabel } from "@/shared/lib/eventLabels";
import { formatDateTime, formatPercent } from "@/shared/lib/format";
import styles from "./EventsTable.module.css";

interface EventRowProps {
  event: MonitoringEvent;
  camera: string;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

const describeDetections = (detections: Detection[]) =>
  detections
    .map(({ label, confidence }) => `${getObjectLabel(label)} ${formatPercent(confidence)}`)
    .join(", ") || "нет";

/** При выборе события перерисовываются только прежняя и новая выбранные строки. */
export const EventRow = memo(function EventRow({
  event,
  camera,
  isSelected,
  onSelect,
}: EventRowProps) {
  return (
    <TableRow hover selected={isSelected} className={styles.row} onClick={() => onSelect(event.id)}>
      <TableCell>
        <button type="button" className={styles.select} aria-pressed={isSelected}>
          {formatDateTime(event.captured_at)}
        </button>
      </TableCell>
      <TableCell>{camera}</TableCell>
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
          {event.is_uncertain && <Chip size="small" variant="outlined" label="Сомнительное" />}
        </div>
      </TableCell>
    </TableRow>
  );
});
