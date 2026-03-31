import type { RestaurantSettings } from '../../../types/restaurant.types';
import styles from './PublicTopCard.module.scss';

type PublicTopCardProps = {
  restaurant: RestaurantSettings;
  onScrollToMenu: () => void;
};

export function PublicTopCard({ restaurant, onScrollToMenu }: PublicTopCardProps) {
  return (
    <section className={styles.card}>
      <div className={styles.coverWrapper}>
        {restaurant.cover_url ? (
          <img className={styles.cover} src={restaurant.cover_url} alt={restaurant.name} />
        ) : (
          <div className={styles.coverPlaceholder}>Нет обложки</div>
        )}

        <div className={styles.overlay}>
          <div className={styles.logoWrapper}>
            {restaurant.logo_url ? (
              <img className={styles.logo} src={restaurant.logo_url} alt={`${restaurant.name} logo`} />
            ) : (
              <div className={styles.logoFallback}>{restaurant.name.slice(0, 1) || 'R'}</div>
            )}
          </div>
        </div>
      </div>

      <div className={styles.content}>
        <div className={styles.headerRow}>
          <div className={styles.mainInfo}>
            <h1 className={styles.title}>{restaurant.name}</h1>
            <p className={styles.subtitle}>Цифровое меню ресторана</p>
          </div>
        </div>

        <button className={styles.ctaButton} onClick={onScrollToMenu}>
          Смотреть меню
        </button>

        <div className={styles.infoGrid}>
          <div className={styles.infoCard}>
            <div className={styles.infoLabel}>Адрес</div>
            <div className={styles.infoValue}>{restaurant.address || 'Не указан'}</div>
          </div>

          <div className={styles.infoCard}>
            <div className={styles.infoLabel}>Режим работы</div>
            <div className={styles.infoValue}>{restaurant.working_hours || 'Не указан'}</div>
          </div>

          <div className={styles.infoCard}>
            <div className={styles.infoLabel}>Контакты</div>
            <a className={styles.infoLink} href={`tel:${restaurant.phone}`}>
              {restaurant.phone || 'Не указан'}
            </a>
          </div>
          <div className={styles.infoCard}>
            <div className={styles.infoLabel}>как нас найти</div>
            <a className={styles.infoLink} href={`tel:${restaurant.gis_link}`}>
              {restaurant.gis_link || 'Не указан'}
            </a>
          </div>

        </div>
      </div>
    </section>
  );
}