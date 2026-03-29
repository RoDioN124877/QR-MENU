import { supabase } from './supabaseClient';
import type { Promotion } from '../types/promotion.types';

export const promotionsApi = {
  async getPublicList() {
    const { data, error } = await supabase
      .from('promotions')
      .select('*')
      .order('sort_order', { ascending: true })
      .returns<Promotion[]>();

    return {
      data: data ?? [],
      error: error?.message ?? null,
    };
  },

  async getAdminList() {
    const { data, error } = await supabase
      .from('promotions')
      .select('*')
      .order('sort_order', { ascending: true })
      .returns<Promotion[]>();

    return {
      data: data ?? [],
      error: error?.message ?? null,
    };
  },

  async createPromotion(payload: {
    title: string;
    subtitle: string;
    image_url: string | null;
    button_text: string | null;
    link_url: string | null;
    sort_order: number;
    is_active: boolean;
  }) {
    const { data, error } = await supabase
      .from('promotions')
      .insert({
        title: payload.title,
        subtitle: payload.subtitle,
        image_url: payload.image_url,
        button_text: payload.button_text,
        link_url: payload.link_url,
        sort_order: payload.sort_order,
        is_active: payload.is_active,
      })
      .select('*')
      .single<Promotion>();

    return {
      data,
      error: error?.message ?? null,
    };
  },

  async updatePromotion(
    id: string,
    payload: {
      title: string;
      subtitle: string;
      image_url: string | null;
      button_text: string | null;
      link_url: string | null;
      sort_order: number;
      is_active: boolean;
    },
  ) {
    const { data, error } = await supabase
      .from('promotions')
      .update({
        title: payload.title,
        subtitle: payload.subtitle,
        image_url: payload.image_url,
        button_text: payload.button_text,
        link_url: payload.link_url,
        sort_order: payload.sort_order,
        is_active: payload.is_active,
      })
      .eq('id', id)
      .select('*')
      .single<Promotion>();

    return {
      data,
      error: error?.message ?? null,
    };
  },

  async setPromotionActive(id: string, isActive: boolean) {
    const { data, error } = await supabase
      .from('promotions')
      .update({
        is_active: isActive,
      })
      .eq('id', id)
      .select('*')
      .single<Promotion>();

    return {
      data,
      error: error?.message ?? null,
    };
  },

  async deletePromotion(id: string) {
    const { error } = await supabase.from('promotions').delete().eq('id', id);

    return {
      error: error?.message ?? null,
    };
  },
};