import { create } from 'zustand';

export type NotificationItem = {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
};

type NotificationsState = {
  items: NotificationItem[];
  push: (params: { type: NotificationItem['type']; message: string }) => void;
  remove: (id: string) => void;
};

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export const useNotificationsStore = create<NotificationsState>((set) => ({
  items: [],

  push: ({ type, message }) => {
    const id = createId();

    set((state) => ({
      items: [...state.items, { id, type, message }],
    }));

    window.setTimeout(() => {
      set((state) => ({
        items: state.items.filter((item) => item.id !== id),
      }));
    }, 3000);
  },

  remove: (id) =>
    set((state) => ({
      items: state.items.filter((item) => item.id !== id),
    })),
}));