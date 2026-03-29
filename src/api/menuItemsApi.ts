import type { MenuItem } from '../types/menu-item.types';
import { supabase } from './supabaseClient';

export const menuItemsApi = {
  async getPublicList() {
    const { data, error } = await supabase
      .from('menu_items')
      .select('*')
      .order('sort_order', { ascending: true })
      .returns<MenuItem[]>();

    return {
      data: data ?? [],
      error: error?.message ?? null,
    };
  },

  async getAdminList() {
    const { data, error } = await supabase
      .from('menu_items')
      .select('*')
      .order('sort_order', { ascending: true })
      .returns<MenuItem[]>();

    return {
      data: data ?? [],
      error: error?.message ?? null,
    };
  },

  async createMenuItem(payload: {
    category_id: string;
    title: string;
    description: string;
    price: number;
    image_url: string | null;
    is_available: boolean;
    is_active: boolean;
    sort_order: number;
  }) {
    const { data, error } = await supabase
      .from('menu_items')
      .insert({
        category_id: payload.category_id,
        title: payload.title,
        description: payload.description,
        price: payload.price,
        image_url: payload.image_url,
        is_available: payload.is_available,
        is_active: payload.is_active,
        sort_order: payload.sort_order,
      })
      .select('*')
      .single<MenuItem>();

    return {
      data,
      error: error?.message ?? null,
    };
  },

  async updateMenuItem(
    id: string,
    payload: {
      category_id: string;
      title: string;
      description: string;
      price: number;
      image_url: string | null;
      is_available: boolean;
      is_active: boolean;
      sort_order: number;
    },
  ) {
    const { data, error } = await supabase
      .from('menu_items')
      .update({
        category_id: payload.category_id,
        title: payload.title,
        description: payload.description,
        price: payload.price,
        image_url: payload.image_url,
        is_available: payload.is_available,
        is_active: payload.is_active,
        sort_order: payload.sort_order,
      })
      .eq('id', id)
      .select('*')
      .single<MenuItem>();

    return {
      data,
      error: error?.message ?? null,
    };
  },

  async setMenuItemActive(id: string, isActive: boolean) {
    const { data, error } = await supabase
      .from('menu_items')
      .update({
        is_active: isActive,
      })
      .eq('id', id)
      .select('*')
      .single<MenuItem>();

    return {
      data,
      error: error?.message ?? null,
    };
  },

  async setMenuItemAvailability(id: string, isAvailable: boolean) {
    const { data, error } = await supabase
      .from('menu_items')
      .update({
        is_available: isAvailable,
      })
      .eq('id', id)
      .select('*')
      .single<MenuItem>();

    return {
      data,
      error: error?.message ?? null,
    };
  },

  async deleteMenuItem(id: string) {
    const { error } = await supabase.from('menu_items').delete().eq('id', id);

    return {
      error: error?.message ?? null,
    };
  },
};