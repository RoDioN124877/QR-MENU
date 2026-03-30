import { useEffect, useState } from 'react';
import { getPublicHomeData } from '../api/public/getPublicHomeData';
import type { PublicHomeData } from '../types/publicMenu';

type State = {
  data: PublicHomeData | null;
  isLoading: boolean;
  error: string | null;
};

export const usePublicHomeData = () => {
  const [state, setState] = useState<State>({
    data: null,
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      try {
        const data = await getPublicHomeData();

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
            error instanceof Error
              ? error.message
              : 'Не удалось загрузить главную страницу',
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