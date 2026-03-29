import { useNotificationsStore } from '../features/notifications/store/notificationsStore';

export function useNotify() {
  const push = useNotificationsStore((state) => state.push);

  return {
    success(message: string) {
      push({ type: 'success', message });
    },
    error(message: string) {
      push({ type: 'error', message });
    },
    info(message: string) {
      push({ type: 'info', message });
    },
  };
}