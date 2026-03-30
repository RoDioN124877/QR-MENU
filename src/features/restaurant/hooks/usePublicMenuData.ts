import { useEffect, useMemo, useState } from 'react';
import { supabase } from '../../../api/supabase';
import type { MenuItemVolume } from '../types/menuItemVolume';

type RestaurantSettings = {
  id: string;
  name: string;
  description: string | null;
  address: string | null;
  phone: string | null;
  whatsapp: string | null;
  instagram: string | null;
  work_hours: string | null;
  logo_url: string | null;
  cover_url: string | null;
  currency: string;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

type MenuSection = {
  id: string;
  title: string;
  subtitle: string | null;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
};

type Category = {
  id: string;
  section_id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
};

export type PublicMenuItem = {
  id: string;
  category_id: string;
  title: string;
  description: string | null;
  price: number;
  old_price: number | null;
  badge: string | null;
  image_url: string | null;
  weight_value: string | null;
  is_available: boolean;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  volumes: MenuItemVolume[];
};

type Promotion = {
  id: string;
  title: string;
  subtitle: string | null;
  image_url: string | null;
  button_text: string | null;
  link_url: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

type State = {
  restaurant: RestaurantSettings | null;
  sections: MenuSection[];
  categories: Category[];
  menuItems: PublicMenuItem[];
  promotions: Promotion[];
  isLoading: boolean;
  error: string | null;
};

export function usePublicMenuData() {
  const [state, setState] = useState<State>({
    restaurant: null,
    sections: [],
    categories: [],
    menuItems: [],
    promotions: [],
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    let isMounted = true;

    async function load() {
      setState((prev) => ({
        ...prev,
        isLoading: true,
        error: null,
      }));

      const [
        restaurantResult,
        sectionsResult,
        categoriesResult,
        menuItemsResult,
        promotionsResult,
        sizesResult,
      ] = await Promise.all([
        supabase
          .from('restaurant_settings')
          .select('*')
          .limit(1)
          .maybeSingle<RestaurantSettings>(),

        supabase
          .from('menu_sections')
          .select('*')
          .order('sort_order', { ascending: true }),

        supabase
          .from('categories')
          .select('*')
          .order('sort_order', { ascending: true }),

        supabase
          .from('menu_items')
          .select('*')
          .order('sort_order', { ascending: true }),

        supabase
          .from('promotions')
          .select('*')
          .order('sort_order', { ascending: true }),

        supabase
          .from('menu_item_sizes')
          .select('*')
          .eq('is_active', true)
          .order('sort_order', { ascending: true }),
      ]);

      if (!isMounted) return;

      const firstError =
        restaurantResult.error ??
        sectionsResult.error ??
        categoriesResult.error ??
        menuItemsResult.error ??
        promotionsResult.error ??
        sizesResult.error;

      if (firstError) {
        setState({
          restaurant: null,
          sections: [],
          categories: [],
          menuItems: [],
          promotions: [],
          isLoading: false,
          error: firstError.message,
        });
        return;
      }

      const volumesByItemId = new Map<string, MenuItemVolume[]>();

      ((sizesResult.data ?? []) as MenuItemVolume[]).forEach((volume) => {
        const existing = volumesByItemId.get(volume.menu_item_id) ?? [];
        existing.push(volume);
        volumesByItemId.set(volume.menu_item_id, existing);
      });

      const menuItemsWithVolumes = (
        (menuItemsResult.data ?? []) as Omit<PublicMenuItem, 'volumes'>[]
      ).map((item) => ({
        ...item,
        volumes: (volumesByItemId.get(item.id) ?? []).sort(
          (a, b) => a.sort_order - b.sort_order,
        ),
      }));

      setState({
        restaurant: restaurantResult.data ?? null,
        sections: (sectionsResult.data ?? []) as MenuSection[],
        categories: (categoriesResult.data ?? []) as Category[],
        menuItems: menuItemsWithVolumes,
        promotions: (promotionsResult.data ?? []) as Promotion[],
        isLoading: false,
        error: null,
      });
    }

    void load();

    return () => {
      isMounted = false;
    };
  }, []);

  return useMemo(() => state, [state]);
}