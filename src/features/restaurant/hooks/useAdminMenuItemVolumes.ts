import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../../api/supabase';
import type { MenuItemVolume } from '../types/menuItemVolume';

export function useAdminMenuItemVolumes(menuItemId: string | null) {
  const [volumes, setVolumes] = useState<MenuItemVolume[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!menuItemId) {
      setVolumes([]);
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    const { data, error: loadError } = await supabase
      .from('menu_item_sizes')
      .select('*')
      .eq('menu_item_id', menuItemId)
      .order('sort_order', { ascending: true });

    if (loadError) {
      setError(loadError.message);
      setVolumes([]);
      setIsLoading(false);
      return;
    }

    setVolumes((data ?? []) as MenuItemVolume[]);
    setIsLoading(false);
  }, [menuItemId]);

  useEffect(() => {
    void load();
  }, [load]);

  const createVolume = useCallback(async () => {
    if (!menuItemId) return;

    const nextSort =
      volumes.length > 0 ? Math.max(...volumes.map((item) => item.sort_order)) + 1 : 1;

    const { error: createError } = await supabase.from('menu_item_sizes').insert({
      id: crypto.randomUUID(),
      menu_item_id: menuItemId,
      title: '250 мл',
      volume_value: '250 мл',
      price: 0,
      old_price: null,
      sort_order: nextSort,
      is_active: true,
      created_at: new Date().toISOString(),
    });

    if (createError) {
      setError(createError.message);
      return;
    }

    await load();
  }, [load, menuItemId, volumes]);

  const updateVolume = useCallback(
    async (id: string, patch: Partial<MenuItemVolume>) => {
      const { error: updateError } = await supabase
        .from('menu_item_sizes')
        .update(patch)
        .eq('id', id);

      if (updateError) {
        setError(updateError.message);
        return;
      }

      await load();
    },
    [load],
  );

  const removeVolume = useCallback(
    async (id: string) => {
      const { error: deleteError } = await supabase
        .from('menu_item_sizes')
        .delete()
        .eq('id', id);

      if (deleteError) {
        setError(deleteError.message);
        return;
      }

      await load();
    },
    [load],
  );

  return {
    volumes,
    isLoading,
    error,
    createVolume,
    updateVolume,
    removeVolume,
    reload: load,
  };
}