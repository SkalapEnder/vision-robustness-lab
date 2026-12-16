"use client";

import { useState } from "react";
import Button from "@mui/material/Button";
import Popover from "@mui/material/Popover";
import { useSelector } from "react-redux";
import { useApi } from "@/shared/api/ApiContext";
import { formatDateTime } from "@/shared/lib/format";
import { useAppDispatch } from "@/shared/store/useAppDispatch";
import { logOut } from "../api/authApi";
import { loggedOut, selectSession } from "../model/authSlice";
import { roleLabels } from "../model/session";
import styles from "./UserMenu.module.css";

export function UserMenu() {
  const api = useApi();
  const dispatch = useAppDispatch();
  const session = useSelector(selectSession);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);

  if (!session) return null;
  const { user, server, expiresAt } = session;

  const handleLogOut = () => {
    dispatch(loggedOut());
    // Выход не ждёт сервер. Если запрос не дойдёт, токен перестанет действовать по сроку.
    logOut(api, session).catch(() => {});
  };

  return (
    <>
      <Button
        color="inherit"
        aria-haspopup="dialog"
        aria-expanded={anchor !== null}
        onClick={(event) => setAnchor(event.currentTarget)}
      >
        {user.name}
      </Button>
      <Popover
        open={anchor !== null}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{ paper: { role: "dialog", "aria-label": "Профиль" } }}
      >
        <div className={styles.profile}>
          <dl className={styles.facts}>
            <dt>Логин</dt>
            <dd>{user.login}</dd>
            <dt>Роль</dt>
            <dd>{roleLabels[user.role]}</dd>
            <dt>Сервер</dt>
            <dd>{server.name}</dd>
            <dt>Сеанс до</dt>
            <dd>{formatDateTime(expiresAt)}</dd>
          </dl>
          <Button variant="outlined" onClick={handleLogOut}>
            Выйти
          </Button>
        </div>
      </Popover>
    </>
  );
}
