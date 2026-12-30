import { memo } from "react";
import Button from "@mui/material/Button";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import type { Camera } from "@/shared/api/types";
import type { JournalFilters as Filters, JournalKind } from "../model/journalView";
import styles from "./JournalFilters.module.css";

interface JournalFiltersProps {
  filters: Filters;
  cameras: Camera[];
  isLoading: boolean;
  onChange: (change: Partial<Filters>) => void;
  onReload: () => void;
}

const kindLabels: Record<JournalKind, string> = {
  all: "Все события",
  uncertain: "Сомнительные",
  alarm: "Тревоги",
};

const shrinkLabel = { inputLabel: { shrink: true } };

export const JournalFilters = memo(function JournalFilters({
  filters,
  cameras,
  isLoading,
  onChange,
  onReload,
}: JournalFiltersProps) {
  return (
    <div className={styles.filters}>
      <TextField
        size="small"
        type="search"
        label="Поиск"
        placeholder="Камера, объект, номер события"
        value={filters.search}
        onChange={(event) => onChange({ search: event.target.value })}
        slotProps={shrinkLabel}
        className={styles.search}
      />
      <TextField
        select
        size="small"
        label="Камера"
        value={filters.cameraId}
        onChange={(event) => onChange({ cameraId: event.target.value })}
        slotProps={{ ...shrinkLabel, select: { displayEmpty: true } }}
        className={styles.select}
      >
        <MenuItem value="">Все камеры</MenuItem>
        {cameras.map((camera) => (
          <MenuItem key={camera.id} value={camera.id}>
            {camera.name}
          </MenuItem>
        ))}
      </TextField>
      <TextField
        select
        size="small"
        label="Показать"
        value={filters.kind}
        onChange={(event) => onChange({ kind: event.target.value as JournalKind })}
        className={styles.select}
      >
        {Object.entries(kindLabels).map(([kind, label]) => (
          <MenuItem key={kind} value={kind}>
            {label}
          </MenuItem>
        ))}
      </TextField>
      <Button size="small" loading={isLoading} onClick={onReload}>
        Обновить
      </Button>
    </div>
  );
});
