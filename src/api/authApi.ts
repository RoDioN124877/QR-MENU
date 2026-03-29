import { supabase } from './supabaseClient';
import type { AuthUser } from '../types/auth.types';

function mapUser(user: { id: string; email?: string | null } | null): AuthUser | null {
  if (!user?.email) {
    return null;
  }

  return {
    id: user.id,
    email: user.email,
  };
}

export const authApi = {
  async login(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    return {
      user: mapUser(data.user),
      error: error?.message ?? null,
    };
  },

  async logout() {
    const { error } = await supabase.auth.signOut();

    return {
      error: error?.message ?? null,
    };
  },

  async getSession() {
    const {
      data: { session },
      error,
    } = await supabase.auth.getSession();

    return {
      user: mapUser(session?.user ?? null),
      error: error?.message ?? null,
    };
  },

  onAuthStateChange(callback: (user: AuthUser | null) => void) {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      callback(mapUser(session?.user ?? null));
    });

    return data.subscription;
  },
};