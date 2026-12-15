import Alert from "@mui/material/Alert";
import AlertTitle from "@mui/material/AlertTitle";
import Button from "@mui/material/Button";
import { formatDateTime } from "@/shared/lib/format";
import type { Notification } from "../model/notificationsSlice";
import styles from "./NotificationList.module.css";

interface NotificationListProps {
  notifications: Notification[];
  onClear: () => void;
  onClose: () => void;
}

export function NotificationList({ notifications, onClear, onClose }: NotificationListProps) {
  return (
    <div className={styles.root}>
      <div className={styles.header}>
        <h2 className={styles.title}>Уведомления</h2>
        {notifications.length > 0 && (
          <Button size="small" onClick={onClear}>
            Очистить
          </Button>
        )}
        <Button size="small" onClick={onClose}>
          Закрыть
        </Button>
      </div>
      {notifications.length === 0 && (
        <p className={styles.empty}>Пока пусто. Здесь появятся новые тревоги и ошибки загрузки.</p>
      )}
      <ul className={styles.list}>
        {notifications.map(({ id, kind, title, text, createdAt, isRead }) => (
          <li key={id}>
            <Alert
              role="presentation"
              severity={kind === "error" ? "error" : "warning"}
              variant={isRead ? "outlined" : "standard"}
            >
              <AlertTitle>{title}</AlertTitle>
              {text}
              <div className={styles.time}>{formatDateTime(createdAt)}</div>
            </Alert>
          </li>
        ))}
      </ul>
    </div>
  );
}
