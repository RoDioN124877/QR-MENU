export type MenuItem = {
  id: string;
  category_id: string;
  title: string;
  description: string;
  price: number;
  old_price: number | null;
  badge_text: string | null;
  image_url: string | null;
  is_available: boolean;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};