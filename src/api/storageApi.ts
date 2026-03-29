import { supabase } from './supabaseClient';

export const STORAGE_BUCKETS = {
  restaurantAssets: 'restaurant-assets',
  menuItems: 'menu-items',
} as const;

function sanitizeFileName(fileName: string) {
  return fileName
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9.\-_]/g, '');
}

export function createRestaurantAssetPath(type: 'logo' | 'cover', file: File) {
  const safeName = sanitizeFileName(file.name);
  const stamp = Date.now();

  return `${type}/${stamp}-${safeName}`;
}

export function createMenuItemImagePath(itemId: string, file: File) {
  const safeName = sanitizeFileName(file.name);
  const stamp = Date.now();

  return `items/${itemId}/${stamp}-${safeName}`;
}

export async function uploadFileToBucket(params: {
  bucket: string;
  path: string;
  file: File;
}) {
  const { data, error } = await supabase.storage
    .from(params.bucket)
    .upload(params.path, params.file, {
      upsert: true,
    });

  return {
    data,
    error: error?.message ?? null,
  };
}

export function getPublicFileUrl(bucket: string, path: string) {
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}