import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

console.log('SUPABASE_URL:', supabaseUrl);
console.log('SUPABASE_KEY_EXISTS:', Boolean(supabaseAnonKey));

if (!supabaseUrl) {
  throw new Error('Не найдена VITE_SUPABASE_URL');
}

if (!supabaseAnonKey) {
  throw new Error('Не найдена VITE_SUPABASE_ANON_KEY');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);