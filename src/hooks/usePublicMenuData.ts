import { useEffect, useState } from 'react';
import { getPublicMenuData } from '../api/public/getPublicMenuData';
import type { PublicMenuData } from '../types/publicMenu';

type State = {
  data: PublicMenuData | null;
  isLoading: boolean;
  error: string | null;
};

export const usePublicMenuData = () => {
  const [state, setState] = useState<State>({
    data: null,
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      try {
        const data = await getPublicMenuData();

        if (!isMounted) return;

        setState({
          data,
          isLoading: false,
          error: null,
        });
      } catch (error) {
        if (!isMounted) return;

        setState({
          data: null,
          isLoading: false,
          error:
            error instanceof Error ? error.message : 'Не удалось загрузить меню',
        });
      }
    };

    void load();

    return () => {
      isMounted = false;
    };
  }, []);

  return state;
};