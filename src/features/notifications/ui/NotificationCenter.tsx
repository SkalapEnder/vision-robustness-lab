"use client";

import { lazy, Suspense, useState } from "react";
import Badge from "@mui/material/Badge";
import Button from "@mui/material/Button";
import { useSelector } from "react-redux";
import { useAppDispatch } from "@/shared/store/useAppDispatch";
import {
  allRead,
  cleared,
  selectNotifications,
  selectUnreadCount,
} from "../model/notificationsSlice";

const NotificationDrawer = lazy(() =>
  import("./NotificationDrawer").then((module) => ({ default: module.NotificationDrawer })),
);

export function NotificationCenter() {
  const dispatch = useAppDispatch();
  const notifications = useSelector(selectNotifications);
  const unreadCount = useSelector(selectUnreadCount);
  const [isOpen, setIsOpen] = useState(false);
  // Панель остаётся на странице после первого открытия, чтобы закрываться с анимацией.
  const [wasOpened, setWasOpened] = useState(false);

  const open = () => {
    setIsOpen(true);
    setWasOpened(true);
  };

  const close = () => {
    setIsOpen(false);
    dispatch(allRead());
  };

  return (
    <>
      <Badge badgeContent={unreadCount} color="error">
        <Button
          color="inherit"
          onClick={open}
          aria-label={`Уведомления, непрочитанных: ${unreadCount}`}
        >
          Уведомления
        </Button>
      </Badge>
      {wasOpened && (
        <Suspense fallback={null}>
          <NotificationDrawer
            isOpen={isOpen}
            notifications={notifications}
            onClear={() => dispatch(cleared())}
            onClose={close}
          />
        </Suspense>
      )}
    </>
  );
}
