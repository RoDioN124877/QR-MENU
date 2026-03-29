import type { RestaurantSettings } from '../../../types/restaurant.types';
import styles from './RestaurantHero.module.scss';

type RestaurantHeroProps = {
  restaurant: RestaurantSettings;
};

export function RestaurantHero({ restaurant }: RestaurantHeroProps) {
  return (
    <section className={styles.hero}>
      <div className={styles.coverWrapper}>
        {restaurant.cover_url ? (
          <img className={styles.cover} src={restaurant.cover_url} alt={restaurant.name} />
        ) : (
          <div className={styles.coverPlaceholder}>Нет обложки</div>
        )}
      </div>

      <div className={styles.content}>
        <div className={styles.logoBlock}>
          {restaurant.logo_url ? (
            <img className={styles.logo} src={restaurant.logo_url} alt={`${restaurant.name} logo`} />
          ) : (
            <div className={styles.logoPlaceholder}>{restaurant.name.slice(0, 1) || 'R'}</div>
          )}
        </div>

        <div className={styles.info}>
          <h1 className={styles.title}>{restaurant.name}</h1>

          <div className={styles.metaList}>
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Адрес</span>
              <span>{restaurant.address}</span>
            </div>

            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Телефон</span>
              <a href={`tel:${restaurant.phone}`}>{restaurant.phone}</a>
            </div>

            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>График</span>
              <span>{restaurant.working_hours}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}