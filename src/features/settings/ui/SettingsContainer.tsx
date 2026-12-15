"use client";

import { useColorScheme } from "@mui/material/styles";
import { useSelector } from "react-redux";
import { useAppDispatch } from "@/shared/store/useAppDispatch";
import { Panel } from "@/shared/ui/Panel";
import { selectSettings, settingsChanged } from "../model/settingsSlice";
import { SettingsForm } from "./SettingsForm";

export function SettingsContainer() {
  const dispatch = useAppDispatch();
  const settings = useSelector(selectSettings);
  // Тему хранит сама MUI, в Redux её не дублируем. До гидратации mode не определён.
  const { mode, setMode } = useColorScheme();

  return (
    <Panel title="Интерфейс" description="Настройки сохраняются в этом браузере.">
      <SettingsForm
        settings={settings}
        theme={mode ?? "system"}
        onSettingsChange={(change) => dispatch(settingsChanged(change))}
        onThemeChange={setMode}
      />
    </Panel>
  );
}
