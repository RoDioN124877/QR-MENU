import { useMemo, useState } from 'react';
import type { MenuItemVolume } from '../../../types/menuItemVolume';
import styles from './MenuItemVolumes.module.scss';

type Props = {
  volumes: MenuItemVolume[];
};

const formatPrice = (value: number) =>
  `${new Intl.NumberFormat('ru-RU').format(value)} ₸`;

const getVolumeText = (volume: MenuItemVolume) => {
  const title = volume.title?.trim() ?? '';
  const volumeValue = volume.volume_value?.trim() ?? '';

  if (title && volumeValue) {
    return `${title} · ${volumeValue}`;
  }

  return title || volumeValue || 'Объём';
};

export default function MenuItemVolumes({ volumes }: Props) {
  const sortedVolumes = useMemo(
    () =>
      [...volumes]
        .filter((volume) => volume.is_active)
        .sort((a, b) => a.sort_order - b.sort_order),
    [volumes],
  );

  const [activeId, setActiveId] = useState<string | null>(
    sortedVolumes[0]?.id ?? null,
  );

  const activeVolume =
    sortedVolumes.find((volume) => volume.id === activeId) ?? sortedVolumes[0] ?? null;

  if (!sortedVolumes.length || !activeVolume) {
    return null;
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.options}>
        {sortedVolumes.map((volume) => (
          <button
            key={volume.id}
            type="button"
            className={volume.id === activeVolume.id ? styles.optionActive : styles.option}
            onClick={() => setActiveId(volume.id)}
          >
            {getVolumeText(volume)}
          </button>
        ))}
      </div>

      <div className={styles.price}>{formatPrice(Math.round(activeVolume.price))}</div>
    </div>
  );
}