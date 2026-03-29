import { useCallback, useEffect, useState } from 'react';
import { menuSectionsApi } from '../api/menuSectionsApi';
import type { MenuSection } from '../types/menu-section.types';

type UseAdminMenuSectionsState = {
  sections: MenuSection[];
  isLoading: boolean;
  error: string | null;
};

export function useAdminMenuSections() {
  const [state, setState] = useState<UseAdminMenuSectionsState>({
    sections: [],
    isLoading: true,
    error: null,
  });

  const loadSections = useCallback(async (showLoader = true) => {
    if (showLoader) {
      setState((prev) => ({
        ...prev,
        isLoading: true,
        error: null,
      }));
    }

    const result = await menuSectionsApi.getAdminList();

    setState({
      sections: result.data ?? [],
      isLoading: false,
      error: result.error,
    });
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadSections(false);
    }, 0);

    return () => clearTimeout(timer);
  }, [loadSections]);

  return {
    ...state,
    reload: loadSections,
  };
}