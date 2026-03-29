import { useNotificationsStore } from '../store/notificationsStore';
import styles from './NotificationsViewport.module.scss';

export function NotificationsViewport() {
  const items = useNotificationsStore((state) => state.items);
  const remove = useNotificationsStore((state) => state.remove);

  return (
    <div className={styles.viewport}>
      {items.map((item) => (
        <div
          key={item.id}
          className={`${styles.item} ${
            item.type === 'success'
              ? styles.success
              : item.type === 'error'
                ? styles.error
                : styles.info
          }`}
          onClick={() => remove(item.id)}
        >
          {item.message}
        </div>
      ))}
    </div>
  );
}