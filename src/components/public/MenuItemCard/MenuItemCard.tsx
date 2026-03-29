import type { MenuItem } from '../../../types/menu-item.types';
import { formatPrice } from '../../../utils/formatPrice';
import styles from './MenuItemCard.module.scss';

type MenuItemCardProps = {
  item: MenuItem;
};

export function MenuItemCard({ item }: MenuItemCardProps) {
  return (
    <article className={styles.card}>
      <div className={styles.imageWrapper}>
        {item.image_url ? (
          <img className={styles.image} src={item.image_url} alt={item.title} />
        ) : (
          <div className={styles.imagePlaceholder}>Нет фото</div>
        )}
      </div>

      <div className={styles.body}>
        <div className={styles.topRow}>
          <h3 className={styles.title}>{item.title}</h3>
          {!item.is_available ? <span className={styles.badge}>Нет в наличии</span> : null}
        </div>

        <p className={styles.description}>{item.description || 'Описание скоро появится.'}</p>

        <div className={styles.bottomRow}>
          <span className={styles.price}>{formatPrice(item.price)}</span>
        </div>
      </div>
    </article>
  );
}