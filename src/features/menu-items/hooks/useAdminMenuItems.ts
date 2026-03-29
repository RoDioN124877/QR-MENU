import { useCallback, useEffect, useState } from 'react';
import { menuItemsApi } from '../../../api/menuItemsApi';
import type { MenuItem } from '../../../types/menu-item.types';

type UseAdminMenuItemsState = {
  menuItems: MenuItem[];
  isLoading: boolean;
  error: string | null;
};

export function useAdminMenuItems() {
  const [state, setState] = useState<UseAdminMenuItemsState>({
    menuItems: [],
    isLoading: true,
    error: null,
  });

  const loadMenuItems = useCallback(async (showLoader = true) => {
    if (showLoader) {
      setState((prev) => ({
        ...prev,
        isLoading: true,
        error: null,
      }));
    }

    const result = await menuItemsApi.getAdminList();

    setState({
      menuItems: result.data ?? [],
      isLoading: false,
      error: result.error,
    });
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadMenuItems(false);
    }, 0);

    return () => {
      clearTimeout(timer);
    };
  }, [loadMenuItems]);

  return {
    ...state,
    reload: loadMenuItems,
  };
}