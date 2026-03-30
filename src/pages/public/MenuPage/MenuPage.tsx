import { useMemo, useRef, useState } from 'react';
import { PublicTopCard } from '../../../components/public/PublicTopCard/PublicTopCard';
import { PromotionsCarousel } from '../../../components/public/PromotionsCarousel/PromotionsCarousel';
import { MenuSectionsCarousel } from '../../../components/public/MenuSectionsCarousel/MenuSectionsCarousel';
import { CategoryChips } from '../../../components/public/CategoryChips/CategoryChips';
import { PublicMenuItemRow } from '../../../components/public/PublicMenuItemRow/PublicMenuItemRow';
import { usePublicMenuData } from '../../../features/restaurant/hooks/usePublicMenuData';
import styles from './MenuPage.module.scss';

export default function MenuPage() {
  const { restaurant, sections, categories, menuItems, promotions, isLoading, error } =
    usePublicMenuData();

  const visibleSections = sections.filter((section) => section.is_active);
  const visibleCategories = categories.filter((category) => category.is_active);
  const visibleMenuItems = menuItems.filter((item) => item.is_active);
  const visiblePromotions = promotions.filter((promotion) => promotion.is_active);

  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);

  const menuRef = useRef<HTMLDivElement | null>(null);

  const resolvedActiveSectionId = useMemo(() => {
    const hasSelectedSection = visibleSections.some((section) => section.id === selectedSectionId);

    if (hasSelectedSection) {
      return selectedSectionId;
    }

    return visibleSections[0]?.id ?? null;
  }, [selectedSectionId, visibleSections]);

  const sectionCategories = useMemo(() => {
    if (!resolvedActiveSectionId) {
      return [];
    }

    return visibleCategories.filter((category) => category.section_id === resolvedActiveSectionId);
  }, [resolvedActiveSectionId, visibleCategories]);

  const resolvedActiveCategoryId = useMemo(() => {
    const hasSelectedCategory = sectionCategories.some(
      (category) => category.id === selectedCategoryId,
    );

    if (hasSelectedCategory) {
      return selectedCategoryId;
    }

    return sectionCategories[0]?.id ?? null;
  }, [selectedCategoryId, sectionCategories]);

  const currentCategoryItems = useMemo(() => {
    if (!resolvedActiveCategoryId) {
      return [];
    }

    return visibleMenuItems.filter((item) => item.category_id === resolvedActiveCategoryId);
  }, [resolvedActiveCategoryId, visibleMenuItems]);

  function handleScrollToMenu() {
    menuRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  }

  if (isLoading) {
    return (
      <div className={styles.statePage}>
        <div className={styles.stateBox}>Загрузка меню...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.statePage}>
        <div className={styles.stateBoxError}>Ошибка: {error}</div>
      </div>
    );
  }

  if (!restaurant || !restaurant.is_published) {
    return (
      <div className={styles.statePage}>
        <div className={styles.stateBox}>Меню пока недоступно.</div>
      </div>
    );
  }

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <PublicTopCard restaurant={restaurant} onScrollToMenu={handleScrollToMenu} />

        <PromotionsCarousel promotions={visiblePromotions} />

        <div ref={menuRef} className={styles.menuBlock}>
          <div className={styles.blockTitle}>Меню</div>

          <MenuSectionsCarousel
            sections={visibleSections}
            activeSectionId={resolvedActiveSectionId}
            onSelectSection={(sectionId) => {
              setSelectedSectionId(sectionId);
              setSelectedCategoryId(null);
            }}
          />

          <CategoryChips
            categories={sectionCategories}
            activeCategoryId={resolvedActiveCategoryId}
            onSelectCategory={(categoryId) => {
              setSelectedCategoryId(categoryId);
            }}
          />

          {resolvedActiveCategoryId ? (
            <section className={styles.itemsSection}>
              <div className={styles.itemsHeader}>
                <h2 className={styles.itemsTitle}>
                  {sectionCategories.find((category) => category.id === resolvedActiveCategoryId)
                    ?.title ?? 'Категория'}
                </h2>
              </div>

              {currentCategoryItems.length === 0 ? (
                <div className={styles.emptyState}>
                  В этой категории пока нет блюд
                </div>
              ) : (
                <div className={styles.itemsList}>
                  {currentCategoryItems.map((item) => (
                    <PublicMenuItemRow key={item.id} item={item} />
                  ))}
                </div>
              )}
            </section>
          ) : (
            <div className={styles.emptyState}>Нет доступных категорий в этом разделе</div>
          )}
        </div>
      </div>

    </main>
  );
}