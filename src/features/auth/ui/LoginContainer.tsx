"use client";

import type { ReactNode } from "react";
import Alert from "@mui/material/Alert";
import { useSelector } from "react-redux";
import { servers } from "@/shared/config/servers";
import { Panel } from "@/shared/ui/Panel";
import { useLogin } from "../hooks/useLogin";
import { selectIsExpired } from "../model/authSlice";
import styles from "./LoginContainer.module.css";
import { LoginForm } from "./LoginForm";

/** hint: подсказка под формой, её содержимое решает тот, кто собирает страницу. */
export function LoginContainer({ hint }: { hint?: ReactNode }) {
  const isExpired = useSelector(selectIsExpired);
  const { submit, isSubmitting, error } = useLogin();

  return (
    <div className={styles.root}>
      <Panel title="Вход" description="У каждого сервера свои пользователи, камеры и события.">
        <div className={styles.content}>
          {isExpired && <Alert severity="info">Сеанс завершён. Войдите ещё раз.</Alert>}
          <LoginForm
            servers={servers}
            isSubmitting={isSubmitting}
            error={error}
            onSubmit={submit}
          />
          {hint}
        </div>
      </Panel>
    </div>
  );
}
