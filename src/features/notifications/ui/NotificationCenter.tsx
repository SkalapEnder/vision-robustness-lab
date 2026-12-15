"use client";

import { useState } from "react";
import Badge from "@mui/material/Badge";
import Button from "@mui/material/Button";
import Drawer from "@mui/material/Drawer";
import { useSelector } from "react-redux";
import { useAppDispatch } from "@/shared/store/useAppDispatch";
import {
  allRead,
  cleared,
  selectNotifications,
  selectUnreadCount,
} from "../model/notificationsSlice";
import { NotificationList } from "./NotificationList";

export function NotificationCenter() {
  const dispatch = useAppDispatch();
  const notifications = useSelector(selectNotifications);
  const unreadCount = useSelector(selectUnreadCount);
  const [isOpen, setIsOpen] = useState(false);

  const close = () => {
    setIsOpen(false);
    dispatch(allRead());
  };

  return (
    <>
      <Badge badgeContent={unreadCount} color="error">
        <Button
          color="inherit"
          onClick={() => setIsOpen(true)}
          aria-label={`Уведомления, непрочитанных: ${unreadCount}`}
        >
          Уведомления
        </Button>
      </Badge>
      <Drawer anchor="right" open={isOpen} onClose={close}>
        <NotificationList
          notifications={notifications}
          onClear={() => dispatch(cleared())}
          onClose={close}
        />
      </Drawer>
    </>
  );
}
