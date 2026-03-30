import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../../api/supabase';
import type { MenuItemVolume } from '../types/menuItemVolume';

export function useAdminMenuItemVolumes(menuItemId: string | null) {
  const [volumes, setVolumes] = useState<MenuItemVolume[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const load = useCallback(async () => {
    if (!menuItemId) {
      setVolumes([]);
      return;
    }

    setIsLoading(true);

    const { data, error } = await supabase
      .from('menu_item_volumes')
      .select('*')
      .eq('menu_item_id', menuItemId)
      .order('sort_order', { ascending: true });

    if (!error) {
      setVolumes((data ?? []) as MenuItemVolume[]);
    }

    setIsLoading(false);
  }, [menuItemId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  const createVolume = useCallback(async () => {
    if (!menuItemId) return;

    const nextSort =
      volumes.length > 0 ? Math.max(...volumes.map((item) => item.sort_order)) + 1 : 1;

    await supabase.from('menu_item_volumes').insert({
      menu_item_id: menuItemId,
      label: '250 мл',
      volume_ml: 250,
      price: 0,
      sort_order: nextSort,
      is_active: true,
    });

    await load();
  }, [load, menuItemId, volumes]);

  const updateVolume = useCallback(
    async (id: string, patch: Partial<MenuItemVolume>) => {
      await supabase
        .from('menu_item_volumes')
        .update({
          ...patch,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id);

      await load();
    },
    [load],
  );

  const removeVolume = useCallback(
    async (id: string) => {
      await supabase.from('menu_item_volumes').delete().eq('id', id);
      await load();
    },
    [load],
  );

  return {
    volumes,
    isLoading,
    createVolume,
    updateVolume,
    removeVolume,
    reload: load,
  };
}