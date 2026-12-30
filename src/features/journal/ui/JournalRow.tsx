import { memo } from "react";
import Chip from "@mui/material/Chip";
import type { RowComponentProps } from "react-window";
import { formatInteger, formatPercent } from "@/shared/lib/format";
import type { JournalRow as Row } from "../model/journalView";
import styles from "./JournalTable.module.css";

/** Обёртка получает весь список от react-window и передаёт дальше только свою строку. */
export function JournalRow({ index, style, rows }: RowComponentProps<{ rows: Row[] }>) {
  return (
    <div role="row" aria-rowindex={index + 2} className={styles.row} style={style}>
      <JournalCells row={rows[index]} />
    </div>
  );
}

const JournalCells = memo(function JournalCells({ row }: { row: Row }) {
  return (
    <>
      <span role="cell">{row.id}</span>
      <span role="cell">{row.time}</span>
      <span role="cell" title={row.camera}>
        {row.camera}
      </span>
      <span role="cell" title={row.objects}>
        {row.objects}
      </span>
      <span role="cell">{row.confidence === null ? "нет" : formatPercent(row.confidence)}</span>
      <span role="cell">{formatInteger(row.latencyMs)} мс</span>
      <span role="cell">
        {row.alarm && (
          <Chip size="small" color={row.isNewAlarm ? "error" : "default"} label={row.alarm} />
        )}{" "}
        {row.isUncertain && <Chip size="small" variant="outlined" label="Сомнительное" />}
      </span>
    </>
  );
});
