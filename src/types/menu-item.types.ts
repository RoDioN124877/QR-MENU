export type MenuItem = {
  id: string;
  category_id: string;
  title: string;
  description: string | null;
  price: number;
  old_price: number | null;
  badge: string | null;
  image_url: string | null;
  weight_value: string | null;
  is_available: boolean;
  is_active: boolean;
  sort_order: number;
  created_at: string;
};