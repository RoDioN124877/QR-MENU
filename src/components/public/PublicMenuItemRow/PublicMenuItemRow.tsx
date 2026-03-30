import type { MenuItemVolume } from '../../../features/restaurant/types/menuItemVolume';
import styles from './PublicMenuItemRow.module.scss';

type PublicMenuItem = {
  id: string;
  category_id: string;
  title: string;
  description: string | null;
  price: number;
  old_price: number | null;
  badge_text: string | null;
  image_url: string | null;
  is_available: boolean;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  volumes?: MenuItemVolume[];
};

type Props = {
  item: PublicMenuItem;
};

const formatPrice = (value: number) =>
  `${new Intl.NumberFormat('ru-RU').format(value)} ₸`;

export function PublicMenuItemRow({ item }: Props) {
  const activeVolumes = (item.volumes ?? [])
    .filter((volume) => volume.is_active)
    .sort((a, b) => a.sort_order - b.sort_order);

  const hasVolumes = activeVolumes.length > 0;

  return (
    <article className={styles.row}>
      <div className={styles.imageWrap}>
        {item.image_url ? (
          <img src={item.image_url} alt={item.title} className={styles.image} />
        ) : (
          <div className={styles.imageFallback} />
        )}
      </div>

      <div className={styles.content}>
        <div className={styles.head}>
          <div className={styles.titleBlock}>
            <h3 className={styles.title}>{item.title}</h3>
            {item.description ? (
              <p className={styles.description}>{item.description}</p>
            ) : null}
          </div>

          {item.badge_text ? (
            <div className={styles.badge}>{item.badge_text}</div>
          ) : null}
        </div>

        {!item.is_available ? (
          <div className={styles.unavailable}>Нет в наличии</div>
        ) : null}

        {hasVolumes ? (
          <div className={styles.volumesList}>
            {activeVolumes.map((volume) => (
              <div key={volume.id} className={styles.volumeRow}>
                <span className={styles.volumePrice}>{formatPrice(volume.price)}</span>
                <span className={styles.volumeDots} />
                <span className={styles.volumeLabel}>{volume.label}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className={styles.priceRow}>
            <span className={styles.price}>{formatPrice(item.price)}</span>
          </div>
        )}
      </div>
    </article>
  );
}