import type { MenuItem } from '../../../types/menu-item.types';
import { formatPrice } from '../../../utils/formatPrice';
import styles from './PublicMenuItemRow.module.scss';

type PublicMenuItemRowProps = {
  item: MenuItem;
};

export function PublicMenuItemRow({ item }: PublicMenuItemRowProps) {
  return (
    <article className={styles.row}>
      <div className={styles.left}>
        {item.image_url ? (
          <img className={styles.image} src={item.image_url} alt={item.title} />
        ) : (
          <div className={styles.imagePlaceholder}>Нет фото</div>
        )}
      </div>

      <div className={styles.center}>
        <div className={styles.titleRow}>
          <h3 className={styles.title}>{item.title}</h3>

          <div className={styles.badges}>
            {item.badge_text ? <span className={styles.badge}>{item.badge_text}</span> : null}
            {!item.is_available ? <span className={styles.unavailable}>Нет в наличии</span> : null}
          </div>
        </div>

        <p className={styles.description}>
          {item.description || 'Описание скоро появится.'}
        </p>

        <div className={styles.priceRow}>
          <span className={styles.price}>{formatPrice(item.price)}</span>

          {item.old_price ? (
            <span className={styles.oldPrice}>{formatPrice(item.old_price)}</span>
          ) : null}
        </div>
      </div>
    </article>
  );
}