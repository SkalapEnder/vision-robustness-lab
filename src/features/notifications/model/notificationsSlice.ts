import { createSlice, nanoid, type PayloadAction } from "@reduxjs/toolkit";

export interface Notification {
  id: string;
  kind: "error" | "alarm";
  title: string;
  text: string;
  createdAt: string;
  isRead: boolean;
}

type NewNotification = Pick<Notification, "kind" | "title" | "text">;

const MAX_ITEMS = 50;

interface NotificationsState {
  items: Notification[];
}

const initialState: NotificationsState = { items: [] };

function add(state: NotificationsState, notification: Notification) {
  // Автообновление повторяет один и тот же сбой, поэтому непрочитанную ошибку не дублируем.
  const isDuplicate =
    notification.kind === "error" &&
    state.items.some((item) => !item.isRead && item.text === notification.text);
  if (isDuplicate) return;
  state.items.unshift(notification);
  state.items.length = Math.min(state.items.length, MAX_ITEMS);
}

const create = (notification: NewNotification): Notification => ({
  ...notification,
  id: nanoid(),
  createdAt: new Date().toISOString(),
  isRead: false,
});

export const notificationsSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {
    notified: {
      reducer(state, { payload }: PayloadAction<Notification>) {
        add(state, payload);
      },
      prepare: (notification: NewNotification) => ({ payload: create(notification) }),
    },
    allRead(state) {
      for (const item of state.items) item.isRead = true;
    },
    cleared(state) {
      state.items = [];
    },
  },
  selectors: {
    selectNotifications: (state) => state.items,
    selectUnreadCount: (state) => state.items.filter((item) => !item.isRead).length,
  },
});

export const { notified, allRead, cleared } = notificationsSlice.actions;
export const { selectNotifications, selectUnreadCount } = notificationsSlice.selectors;
