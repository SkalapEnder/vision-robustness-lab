import Chip from "@mui/material/Chip";
import TableCell from "@mui/material/TableCell";
import TableRow from "@mui/material/TableRow";
import { formatInteger, formatPercent } from "@/shared/lib/format";
import type { JournalRow as Row } from "../model/journalView";
import styles from "./JournalRow.module.css";

export function JournalRow({ row }: { row: Row }) {
  return (
    <TableRow hover>
      <TableCell>{row.id}</TableCell>
      <TableCell className={styles.nowrap}>{row.time}</TableCell>
      <TableCell>{row.camera}</TableCell>
      <TableCell>{row.objects}</TableCell>
      <TableCell>{row.confidence === null ? "нет" : formatPercent(row.confidence)}</TableCell>
      <TableCell className={styles.nowrap}>{formatInteger(row.latencyMs)} мс</TableCell>
      <TableCell>
        <div className={styles.chips}>
          {row.alarm && (
            <Chip size="small" color={row.isNewAlarm ? "error" : "default"} label={row.alarm} />
          )}
          {row.isUncertain && <Chip size="small" variant="outlined" label="Сомнительное" />}
        </div>
      </TableCell>
    </TableRow>
  );
}
