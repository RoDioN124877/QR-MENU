import type { ChangeEvent } from 'react';
import { useAdminMenuItemVolumes } from '../../../features/restaurant/hooks/useAdminMenuItemVolumes';
import styles from './MenuItemVolumesEditor.module.scss';

type Props = {
  menuItemId: string | null;
};

export function MenuItemVolumesEditor({ menuItemId }: Props) {
  const {
    volumes,
    isLoading,
    error,
    createVolume,
    updateVolume,
    removeVolume,
  } = useAdminMenuItemVolumes(menuItemId);

  if (!menuItemId) {
    return (
      <div className={styles.empty}>
        Сначала выбери блюдо, потом можно задать объемы напитка.
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.head}>
        <h3>Объемы напитка</h3>
        <button type="button" onClick={() => void createVolume()} className={styles.addButton}>
          Добавить объем
        </button>
      </div>

      {isLoading ? <div>Загрузка...</div> : null}
      {error ? <div className={styles.empty}>{error}</div> : null}

      <div className={styles.list}>
        {volumes.map((volume) => (
          <div key={volume.id} className={styles.row}>
            <input
              value={volume.title}
              onChange={(event: ChangeEvent<HTMLInputElement>) =>
                void updateVolume(volume.id, { title: event.target.value })
              }
              placeholder="Например Маленький"
            />

            <input
              value={volume.volume_value}
              onChange={(event: ChangeEvent<HTMLInputElement>) =>
                void updateVolume(volume.id, { volume_value: event.target.value })
              }
              placeholder="Например 250 мл"
            />

            <input
              type="number"
              value={volume.price}
              onChange={(event: ChangeEvent<HTMLInputElement>) =>
                void updateVolume(volume.id, { price: Number(event.target.value) })
              }
              placeholder="Цена"
            />

            <input
              type="number"
              value={volume.old_price ?? ''}
              onChange={(event: ChangeEvent<HTMLInputElement>) =>
                void updateVolume(volume.id, {
                  old_price: event.target.value ? Number(event.target.value) : null,
                })
              }
              placeholder="Старая цена"
            />

            <input
              type="number"
              value={volume.sort_order}
              onChange={(event: ChangeEvent<HTMLInputElement>) =>
                void updateVolume(volume.id, { sort_order: Number(event.target.value) })
              }
              placeholder="Порядок"
            />

            <label className={styles.checkbox}>
              <input
                type="checkbox"
                checked={volume.is_active}
                onChange={(event: ChangeEvent<HTMLInputElement>) =>
                  void updateVolume(volume.id, { is_active: event.target.checked })
                }
              />
              active
            </label>

            <button
              type="button"
              className={styles.deleteButton}
              onClick={() => void removeVolume(volume.id)}
            >
              Удалить
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}