import { memo } from "react";
import Button from "@mui/material/Button";
import FormControlLabel from "@mui/material/FormControlLabel";
import MenuItem from "@mui/material/MenuItem";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import type { Camera } from "@/shared/api/types";
import type { EventFilters as Filters } from "../model/monitoringSlice";
import styles from "./EventFilters.module.css";

interface EventFiltersProps {
  filters: Filters;
  cameras: Camera[];
  onChange: (change: Partial<Filters>) => void;
  onReset: () => void;
}

const shrinkLabel = { inputLabel: { shrink: true } };

export const EventFilters = memo(function EventFilters({ filters, cameras, onChange, onReset }: EventFiltersProps) {
  const isFiltered = Boolean(
    filters.cameraId || filters.from || filters.to || filters.onlyUncertain,
  );

  return (
    <div className={styles.filters}>
      <TextField
        select
        size="small"
        label="Камера"
        value={filters.cameraId}
        onChange={(event) => onChange({ cameraId: event.target.value })}
        slotProps={{ ...shrinkLabel, select: { displayEmpty: true } }}
        className={styles.camera}
      >
        <MenuItem value="">Все камеры</MenuItem>
        {cameras.map((camera) => (
          <MenuItem key={camera.id} value={camera.id}>
            {camera.name}
          </MenuItem>
        ))}
      </TextField>
      <TextField
        size="small"
        type="datetime-local"
        label="С"
        value={filters.from}
        onChange={(event) => onChange({ from: event.target.value })}
        slotProps={shrinkLabel}
      />
      <TextField
        size="small"
        type="datetime-local"
        label="По"
        value={filters.to}
        onChange={(event) => onChange({ to: event.target.value })}
        slotProps={shrinkLabel}
      />
      <FormControlLabel
        label="Только сомнительные"
        control={
          <Switch
            checked={filters.onlyUncertain}
            onChange={(_, onlyUncertain) => onChange({ onlyUncertain })}
          />
        }
      />
      {isFiltered && (
        <Button size="small" onClick={onReset}>
          Сбросить
        </Button>
      )}
    </div>
  );
});
