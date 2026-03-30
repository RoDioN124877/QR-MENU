import type { Category } from '../types/category.types';
import { supabase } from './supabaseClient';

export const categoriesApi = {
  async getPublicList() {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('sort_order', { ascending: true })
      .returns<Category[]>();

    return {
      data: data ?? [],
      error: error?.message ?? null,
    };
  },

  async getAdminList() {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('sort_order', { ascending: true })
      .returns<Category[]>();

    return {
      data: data ?? [],
      error: error?.message ?? null,
    };
  },

  async createCategory(payload: {
    section_id: string;
    title: string;
    sort_order: number;
    is_active: boolean;
  }) {
    const { data, error } = await supabase
      .from('categories')
      .insert({
        section_id: payload.section_id,
        title: payload.title,
        sort_order: payload.sort_order,
        is_active: payload.is_active,
      })
      .select('*')
      .single<Category>();

    return {
      data,
      error: error?.message ?? null,
    };
  },

  async updateCategory(
    id: string,
    payload: {
      section_id: string;
      title: string;
      sort_order: number;
      is_active: boolean;
    },
  ) {
    const { data, error } = await supabase
      .from('categories')
      .update({
        section_id: payload.section_id,
        title: payload.title,
        sort_order: payload.sort_order,
        is_active: payload.is_active,
      })
      .eq('id', id)
      .select('*')
      .single<Category>();

    return {
      data,
      error: error?.message ?? null,
    };
  },

  async setCategoryActive(id: string, isActive: boolean) {
    const { data, error } = await supabase
      .from('categories')
      .update({
        is_active: isActive,
      })
      .eq('id', id)
      .select('*')
      .single<Category>();

    return {
      data,
      error: error?.message ?? null,
    };
  },

  async deleteCategory(id: string) {
    const { error } = await supabase.from('categories').delete().eq('id', id);

    return {
      error: error?.message ?? null,
    };
  },
};
