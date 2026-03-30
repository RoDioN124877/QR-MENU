import { supabase } from '../supabase';
import type {
  MenuSection,
  PublicHomeData,
  RestaurantSettings,
} from '../../types/publicMenu';
import type {
  Promotion,
  PromotionTarget,
  PromotionWithTargets,
} from '../../types/promotion';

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

export const getPublicHomeData = async (): Promise<PublicHomeData> => {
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
          image_url,
          sort_order,
          is_active,
          created_at,
          updated_at,
          categories (
            id,
            section_id,
            title,
            sort_order,
            is_active,
            created_at,
            updated_at,
            menu_items (
              id,
              category_id,
              title,
              description,
              price,
              old_price,
              badge_text,
              image_url,
              is_available,
              is_active,
              sort_order,
              created_at,
              updated_at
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

  const sections = (sectionsResult.data ?? []) as unknown as MenuSection[];
  const promotions = mapPromotionsWithTargets(
    (promotionsResult.data ?? []) as Promotion[],
    (targetsResult.data ?? []) as PromotionTarget[],
  );

  return {
    settings: settingsResult.data ?? null,
    sections,
    promotions,
  };
};