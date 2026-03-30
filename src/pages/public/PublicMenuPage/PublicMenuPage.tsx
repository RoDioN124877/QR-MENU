import { Link } from 'react-router-dom';
import { useMemo, useState } from 'react';
import { usePublicMenuData } from '../../../hooks/usePublicMenuData';
import { PageTransition } from '../../../components/public/PageTransition/PageTransition';
import { SiteFooter } from '../../../components/public/SiteFooter/SiteFooter';
import type {
  CatalogCategoryView,
  CatalogMenuItemView,
  CatalogSectionView,
} from '../../../types/publicMenu';
import type { PromotionWithTargets } from '../../../types/promotion';
import styles from './PublicMenuPage.module.scss';

const formatPrice = (value: number) =>
  `${new Intl.NumberFormat('ru-RU').format(value)} ₸`;

export const PublicMenuPage = () => {
  const { data, isLoading, error } = usePublicMenuData();
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);

  const sections = useMemo(() => {
    if (!data) return [];
    if (!activeSectionId) return data.sections;
    return data.sections.filter(
      (section: CatalogSectionView) => section.id === activeSectionId,
    );
  }, [data, activeSectionId]);

  if (isLoading) {
    return <div className={styles.state}>Загрузка меню...</div>;
  }

  if (error || !data) {
    return <div className={styles.state}>{error ?? 'Ошибка загрузки меню'}</div>;
  }

  return (
    <PageTransition>
      <div className={styles.page}>
        <header className={styles.header}>
          <div className={styles.headerInner}>
            <Link to="/" className={styles.backLink}>
              ← Главное меню
            </Link>

            <div className={styles.brandBlock}>
              {data.settings?.logo_url ? (
                <img
                  src={data.settings.logo_url}
                  alt={data.settings.name ?? 'logo'}
                  className={styles.logo}
                />
              ) : null}

              <div>
                <div className={styles.subtitle}>Меню блюд</div>
                <h1 className={styles.title}>{data.settings?.name ?? 'Меню'}</h1>
              </div>
            </div>
          </div>
        </header>

        <section className={styles.section}>
          <div className={styles.promoRow}>
            {data.promotions.map((promotion: PromotionWithTargets) => (
              <article key={promotion.id} className={styles.promoCard}>
                {promotion.image_url ? (
                  <img
                    src={promotion.image_url}
                    alt={promotion.title}
                    className={styles.promoImage}
                  />
                ) : null}

                <div className={styles.promoBody}>
                  <div className={styles.promoBadge}>
                    {promotion.custom_badge_text ??
                      promotion.custom_label_text ??
                      'Акция'}
                  </div>
                  <h3>{promotion.title}</h3>
                  {promotion.subtitle ? <p>{promotion.subtitle}</p> : null}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.chips}>
            <button
              type="button"
              className={!activeSectionId ? styles.chipActive : styles.chip}
              onClick={() => setActiveSectionId(null)}
            >
              Все разделы
            </button>

            {data.sections.map((section: CatalogSectionView) => (
              <button
                key={section.id}
                type="button"
                className={
                  activeSectionId === section.id ? styles.chipActive : styles.chip
                }
                onClick={() => setActiveSectionId(section.id)}
              >
                {section.title}
              </button>
            ))}
          </div>
        </section>

        <section className={styles.catalog}>
          {sections.map((section: CatalogSectionView) => (
            <div key={section.id} className={styles.sectionBlock}>
              <div className={styles.sectionHeader}>
                <h2>{section.title}</h2>
              </div>

              {section.categories.map((category: CatalogCategoryView) => (
                <div key={category.id} className={styles.categoryBlock}>
                  <h3 className={styles.categoryTitle}>{category.title}</h3>

                  <div className={styles.itemsGrid}>
                    {category.menu_items.map((item: CatalogMenuItemView) => (
                      <article
                        key={item.id}
                        className={
                          !item.is_available
                            ? styles.itemCardDisabled
                            : styles.itemCard
                        }
                      >
                        {item.image_url ? (
                          <img
                            src={item.image_url}
                            alt={item.title}
                            className={styles.itemImage}
                          />
                        ) : null}

                        <div className={styles.itemBody}>
                          <div className={styles.itemTop}>
                            <div>
                              <h4>{item.title}</h4>
                              {item.description ? <p>{item.description}</p> : null}
                            </div>

                            {!item.is_available ? (
                              <span className={styles.unavailable}>
                                Нет в наличии
                              </span>
                            ) : null}
                          </div>

                          <div className={styles.itemBottom}>
                            <div className={styles.priceBlock}>
                              {item.display_old_price ? (
                                <span className={styles.oldPrice}>
                                  {formatPrice(item.display_old_price)}
                                </span>
                              ) : null}

                              <span className={styles.finalPrice}>
                                {formatPrice(item.final_price)}
                              </span>
                            </div>

                            {item.effective_badge_text ? (
                              <span className={styles.itemBadge}>
                                {item.effective_badge_text}
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </section>

        <SiteFooter settings={data.settings} />
      </div>
    </PageTransition>
  );
};