import { useCallback, useEffect, useState } from 'react';
import { categoriesApi } from '../../../api/categoriesApi';
import type { Category } from '../../../types/category.types';

type UseAdminCategoriesState = {
  categories: Category[];
  isLoading: boolean;
  error: string | null;
};

export function useAdminCategories() {
  const [state, setState] = useState<UseAdminCategoriesState>({
    categories: [],
    isLoading: true,
    error: null,
  });

  const loadCategories = useCallback(async (showLoader = true) => {
    if (showLoader) {
      setState((prev) => ({
        ...prev,
        isLoading: true,
        error: null,
      }));
    }

    const result = await categoriesApi.getAdminList();

    setState({
      categories: result.data ?? [],
      isLoading: false,
      error: result.error,
    });
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadCategories(false);
    }, 0);

    return () => {
      clearTimeout(timer);
    };
  }, [loadCategories]);

  return {
    ...state,
    reload: loadCategories,
  };
}