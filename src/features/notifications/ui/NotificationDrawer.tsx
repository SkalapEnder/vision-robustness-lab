import Drawer from "@mui/material/Drawer";
import type { Notification } from "../model/notificationsSlice";
import { NotificationList } from "./NotificationList";

interface NotificationDrawerProps {
  isOpen: boolean;
  notifications: Notification[];
  onClear: () => void;
  onClose: () => void;
}

export function NotificationDrawer({ isOpen, onClose, ...list }: NotificationDrawerProps) {
  return (
    <Drawer anchor="right" open={isOpen} onClose={onClose}>
      <NotificationList {...list} onClose={onClose} />
    </Drawer>
  );
}
