import { useEffect, useState } from 'react';
import { restaurantApi } from '../../../api/restaurantApi';
import { categoriesApi } from '../../../api/categoriesApi';
import { menuItemsApi } from '../../../api/menuItemsApi';
import { menuSectionsApi } from '../../../api/menuSectionsApi';
import { promotionsApi } from '../../../api/promotionsApi';
import type { RestaurantSettings } from '../../../types/restaurant.types';
import type { Category } from '../../../types/category.types';
import type { MenuItem } from '../../../types/menu-item.types';
import type { MenuSection } from '../../../types/menu-section.types';
import type { Promotion } from '../../../types/promotion.types';

type PublicMenuDataState = {
  restaurant: RestaurantSettings | null;
  sections: MenuSection[];
  categories: Category[];
  menuItems: MenuItem[];
  promotions: Promotion[];
  isLoading: boolean;
  error: string | null;
};

export function usePublicMenuData() {
  const [state, setState] = useState<PublicMenuDataState>({
    restaurant: null,
    sections: [],
    categories: [],
    menuItems: [],
    promotions: [],
    isLoading: true,
    error: null,
  });

  useEffect(() => {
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
      ] = await Promise.all([
        restaurantApi.getPublicSettings(),
        menuSectionsApi.getPublicList(),
        categoriesApi.getPublicList(),
        menuItemsApi.getPublicList(),
        promotionsApi.getPublicList(),
      ]);

      const error =
        restaurantResult.error ??
        sectionsResult.error ??
        categoriesResult.error ??
        menuItemsResult.error ??
        promotionsResult.error ??
        null;

      setState({
        restaurant: restaurantResult.data ?? null,
        sections: sectionsResult.data ?? [],
        categories: categoriesResult.data ?? [],
        menuItems: menuItemsResult.data ?? [],
        promotions: promotionsResult.data ?? [],
        isLoading: false,
        error,
      });
    }

    void load();
  }, []);

  return state;
}