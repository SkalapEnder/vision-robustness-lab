"use client";

import { useSyncExternalStore } from "react";
import Button from "@mui/material/Button";
import FormControlLabel from "@mui/material/FormControlLabel";
import Switch from "@mui/material/Switch";
import { Panel } from "@/shared/ui/Panel";
import { isMockFailureEnabled, setMockFailure } from "./failure";
import { endAllSessions } from "./sessions";

const CHANGE_EVENT = "vrl:mock-failure-change";

function subscribe(listener: () => void) {
  window.addEventListener(CHANGE_EVENT, listener);
  return () => window.removeEventListener(CHANGE_EVENT, listener);
}

export function MockControls() {
  // Значение хранится в браузере, на сервере переключатель всегда выключен.
  const isEnabled = useSyncExternalStore(subscribe, isMockFailureEnabled, () => false);

  return (
    <Panel
      title="Демо-сервер"
      description="Приложение работает на сгенерированных данных. Здесь можно увидеть, как оно ведёт себя, когда сервер отвечает ошибкой или завершает сеанс."
    >
      <FormControlLabel
        label="Отвечать ошибкой на запросы данных"
        control={
          <Switch
            checked={isEnabled}
            onChange={(_, checked) => {
              setMockFailure(checked);
              window.dispatchEvent(new Event(CHANGE_EVENT));
            }}
          />
        }
      />
      <div>
        <Button onClick={endAllSessions}>Завершить все сеансы</Button>
      </div>
    </Panel>
  );
}
