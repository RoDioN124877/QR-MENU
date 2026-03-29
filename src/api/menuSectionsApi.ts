import { supabase } from './supabaseClient';
import type { MenuSection } from '../types/menu-section.types';

export const menuSectionsApi = {
  async getPublicList() {
    const { data, error } = await supabase
      .from('menu_sections')
      .select('*')
      .order('sort_order', { ascending: true })
      .returns<MenuSection[]>();

    return {
      data: data ?? [],
      error: error?.message ?? null,
    };
  },

  async getAdminList() {
    const { data, error } = await supabase
      .from('menu_sections')
      .select('*')
      .order('sort_order', { ascending: true })
      .returns<MenuSection[]>();

    return {
      data: data ?? [],
      error: error?.message ?? null,
    };
  },

  async createSection(payload: {
    title: string;
    image_url: string | null;
    sort_order: number;
    is_active: boolean;
  }) {
    const { data, error } = await supabase
      .from('menu_sections')
      .insert({
        title: payload.title,
        image_url: payload.image_url,
        sort_order: payload.sort_order,
        is_active: payload.is_active,
      })
      .select('*')
      .single<MenuSection>();

    return {
      data,
      error: error?.message ?? null,
    };
  },

  async updateSection(
    id: string,
    payload: {
      title: string;
      image_url: string | null;
      sort_order: number;
      is_active: boolean;
    },
  ) {
    const { data, error } = await supabase
      .from('menu_sections')
      .update({
        title: payload.title,
        image_url: payload.image_url,
        sort_order: payload.sort_order,
        is_active: payload.is_active,
      })
      .eq('id', id)
      .select('*')
      .single<MenuSection>();

    return {
      data,
      error: error?.message ?? null,
    };
  },

  async setSectionActive(id: string, isActive: boolean) {
    const { data, error } = await supabase
      .from('menu_sections')
      .update({
        is_active: isActive,
      })
      .eq('id', id)
      .select('*')
      .single<MenuSection>();

    return {
      data,
      error: error?.message ?? null,
    };
  },

  async deleteSection(id: string) {
    const { error } = await supabase.from('menu_sections').delete().eq('id', id);

    return {
      error: error?.message ?? null,
    };
  },
};