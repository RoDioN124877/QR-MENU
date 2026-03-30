import { supabase } from '../supabase';
import type {
  MenuSection,
  PublicMenuData,
  RestaurantSettings,
} from '../../types/publicMenu';
import type {
  Promotion,
  PromotionTarget,
  PromotionWithTargets,
} from '../../types/promotion';
import { mapPublicCatalogView } from '../../utils/promotions/mapPublicCatalogView';

const mapPromotionsWithTargets = (
  promotions: Promotion[],
  targets: PromotionTarget[],
): PromotionWithTargets[] => {
  return promotions.map((promotion: Promotion) => ({
    ...promotion,
    targets: targets.filter(
      (target: PromotionTarget) => target.promotion_id === promotion.id,
    ),
  }));
};

export const getPublicMenuData = async (): Promise<PublicMenuData> => {
  const [settingsResult, sectionsResult, promotionsResult, targetsResult] =
    await Promise.all([
      supabase
        .from('restaurant_settings')
        .select('*')
        .limit(1)
        .maybeSingle<RestaurantSettings>(),
      supabase
        .from('menu_sections')
        .select(`
          id,
          title,
          subtitle,
          image_url,
          sort_order,
          is_active,
          created_at,
          categories (
            id,
            section_id,
            title,
            description,
            image_url,
            sort_order,
            is_active,
            created_at,
            menu_items (
              id,
              category_id,
              title,
              description,
              price,
              old_price,
              badge,
              image_url,
              weight_value,
              is_available,
              is_active,
              sort_order,
              created_at,
              menu_item_sizes (
                id,
                menu_item_id,
                title,
                volume_value,
                price,
                old_price,
                sort_order,
                is_active,
                created_at
              )
            )
          )
        `)
        .eq('is_active', true)
        .order('sort_order', { ascending: true }),
      supabase
        .from('promotions')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true }),
      supabase.from('promotion_targets').select('*'),
    ]);

  if (settingsResult.error) throw settingsResult.error;
  if (sectionsResult.error) throw sectionsResult.error;
  if (promotionsResult.error) throw promotionsResult.error;
  if (targetsResult.error) throw targetsResult.error;

  const rawSections = (sectionsResult.data ?? []) as unknown as MenuSection[];
  const promotions = mapPromotionsWithTargets(
    (promotionsResult.data ?? []) as Promotion[],
    (targetsResult.data ?? []) as PromotionTarget[],
  );

  return {
    settings: settingsResult.data ?? null,
    sections: mapPublicCatalogView(rawSections, promotions),
    promotions,
  };
};