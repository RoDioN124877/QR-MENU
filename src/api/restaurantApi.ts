import type { RestaurantSettings } from '../types/restaurant.types';
import { supabase } from './supabaseClient';

export const restaurantApi = {
  async getPublicSettings() {
    const { data, error } = await supabase
      .from('restaurant_settings')
      .select('*')
      .limit(1)
      .maybeSingle<RestaurantSettings>();

    return {
      data,
      error: error?.message ?? null,
    };
  },

  async getAdminSettings() {
    const { data, error } = await supabase
      .from('restaurant_settings')
      .select('*')
      .limit(1)
      .maybeSingle<RestaurantSettings>();

    return {
      data,
      error: error?.message ?? null,
    };
  },

  async updateSettings(
    payload: Pick<
      RestaurantSettings,
      'id' | 'name' | 'logo_url' | 'cover_url' | 'address' | 'phone' | 'working_hours' | 'is_published'
    >,
  ) {
    const { data, error } = await supabase
      .from('restaurant_settings')
      .update({
        name: payload.name,
        logo_url: payload.logo_url,
        cover_url: payload.cover_url,
        address: payload.address,
        phone: payload.phone,
        working_hours: payload.working_hours,
        is_published: payload.is_published,
      })
      .eq('id', payload.id)
      .select('*')
      .single<RestaurantSettings>();

    return {
      data,
      error: error?.message ?? null,
    };
  },
};