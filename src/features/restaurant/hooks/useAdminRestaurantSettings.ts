import { useCallback, useEffect, useState } from 'react';
import { restaurantApi } from '../../../api/restaurantApi';
import type { RestaurantSettings } from '../../../types/restaurant.types';

type UseAdminRestaurantSettingsState = {
  restaurant: RestaurantSettings | null;
  isLoading: boolean;
  error: string | null;
};

export function useAdminRestaurantSettings() {
  const [state, setState] = useState<UseAdminRestaurantSettingsState>({
    restaurant: null,
    isLoading: true,
    error: null,
  });

  const loadRestaurant = useCallback(async (showLoader = true) => {
    if (showLoader) {
      setState((prev) => ({
        ...prev,
        isLoading: true,
        error: null,
      }));
    }

    const result = await restaurantApi.getAdminSettings();

    setState({
      restaurant: result.data ?? null,
      isLoading: false,
      error: result.error,
    });
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadRestaurant(false);
    }, 0);

    return () => clearTimeout(timer);
  }, [loadRestaurant]);

  return {
    ...state,
    reload: loadRestaurant,
  };
}