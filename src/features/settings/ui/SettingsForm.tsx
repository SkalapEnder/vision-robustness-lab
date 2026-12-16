import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import { eventsPerPageOptions, refreshOptions, type Settings } from "../model/settingsSlice";
import styles from "./SettingsForm.module.css";

type Theme = "light" | "dark" | "system";

const themeLabels: Record<Theme, string> = {
  system: "Как в системе",
  light: "Светлая",
  dark: "Тёмная",
};

interface SettingsFormProps {
  settings: Settings;
  theme: Theme;
  onSettingsChange: (change: Partial<Settings>) => void;
  onThemeChange: (theme: Theme) => void;
}

export function SettingsForm({
  settings,
  theme,
  onSettingsChange,
  onThemeChange,
}: SettingsFormProps) {
  return (
    <div className={styles.form}>
      <TextField
        select
        label="Тема"
        value={theme}
        onChange={(event) => onThemeChange(event.target.value as Theme)}
      >
        {Object.entries(themeLabels).map(([value, label]) => (
          <MenuItem key={value} value={value}>
            {label}
          </MenuItem>
        ))}
      </TextField>
      
      <TextField
        select
        label="Событий на странице"
        value={settings.eventsPerPage}
        onChange={(event) => onSettingsChange({ eventsPerPage: Number(event.target.value) })}
      >
        {eventsPerPageOptions.map((value) => (
          <MenuItem key={value} value={value}>
            {value}
          </MenuItem>
        ))}
      </TextField>

      <TextField
        select
        label="Обновление ленты"
        value={settings.refreshSeconds}
        onChange={(event) => onSettingsChange({ refreshSeconds: Number(event.target.value) })}
      >
        {refreshOptions.map((value) => (
          <MenuItem key={value} value={value}>
            {value === 0 ? "Выключено" : `Каждые ${value} секунд`}
          </MenuItem>
        ))}
      </TextField>
    </div>
  );
}
