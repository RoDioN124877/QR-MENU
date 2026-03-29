import type { Promotion } from '../../../types/promotion.types';
import styles from './PromotionsCarousel.module.scss';

type PromotionsCarouselProps = {
  promotions: Promotion[];
};

export function PromotionsCarousel({ promotions }: PromotionsCarouselProps) {
  if (promotions.length === 0) {
    return null;
  }

  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <h2 className={styles.title}>Акции и предложения</h2>
      </div>

      <div className={styles.scroller}>
        {promotions.map((promotion) => (
          <article key={promotion.id} className={styles.card}>
            {promotion.image_url ? (
              <img className={styles.image} src={promotion.image_url} alt={promotion.title} />
            ) : (
              <div className={styles.imagePlaceholder}>Акция</div>
            )}

            <div className={styles.body}>
              <div className={styles.promoTitle}>{promotion.title}</div>
              <div className={styles.promoSubtitle}>{promotion.subtitle}</div>

              {promotion.button_text ? (
                <div className={styles.buttonFake}>{promotion.button_text}</div>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}