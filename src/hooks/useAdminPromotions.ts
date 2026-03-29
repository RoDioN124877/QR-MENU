import { useCallback, useEffect, useState } from 'react';
import { promotionsApi } from '../api/promotionsApi';
import type { Promotion } from '../types/promotion.types';

type UseAdminPromotionsState = {
  promotions: Promotion[];
  isLoading: boolean;
  error: string | null;
};

export function useAdminPromotions() {
  const [state, setState] = useState<UseAdminPromotionsState>({
    promotions: [],
    isLoading: true,
    error: null,
  });

  const loadPromotions = useCallback(async (showLoader = true) => {
    if (showLoader) {
      setState((prev) => ({
        ...prev,
        isLoading: true,
        error: null,
      }));
    }

    const result = await promotionsApi.getAdminList();

    setState({
      promotions: result.data ?? [],
      isLoading: false,
      error: result.error,
    });
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadPromotions(false);
    }, 0);

    return () => clearTimeout(timer);
  }, [loadPromotions]);

  return {
    ...state,
    reload: loadPromotions,
  };
}