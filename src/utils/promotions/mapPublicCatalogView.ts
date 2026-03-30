import type {
  CatalogMenuItemView,
  CatalogSectionView,
  MenuSection,
} from '../../types/publicMenu';
import type { PromotionWithTargets } from '../../types/promotion';
import { calculatePromoPrice } from './calculatePromoPrice';
import { resolveItemPromotion } from './resolveItemPromotion';

export const mapPublicCatalogView = (
  sections: MenuSection[],
  promotions: PromotionWithTargets[],
): CatalogSectionView[] => {
  return sections.map((section: MenuSection) => ({
    ...section,
    categories: section.categories.map((category) => ({
      ...category,
      menu_items: category.menu_items.map((item): CatalogMenuItemView => {
        const appliedPromotion = resolveItemPromotion({
          itemId: item.id,
          categoryId: category.id,
          sectionId: section.id,
          promotions,
        });

        const pricing = calculatePromoPrice({
          basePrice: item.price,
          fallbackOldPrice: item.old_price,
          fallbackBadgeText: item.badge,
          promotion: appliedPromotion,
        });

        return {
          id: item.id,
          section_id: section.id,
          category_id: category.id,
          title: item.title,
          description: item.description,
          image_url: item.image_url,
          is_available: item.is_available,
          base_price: item.price,
          final_price: pricing.finalPrice,
          display_old_price: pricing.displayOldPrice,
          effective_badge_text: pricing.effectiveBadgeText,
          applied_promotion: appliedPromotion,
          volumes: (item.menu_item_sizes ?? item.menu_item_volumes ?? item.volumes ?? [])
            .filter((volume) => volume.is_active)
            .sort((a, b) => a.sort_order - b.sort_order),
        };
      }),
    })),
  }));
};