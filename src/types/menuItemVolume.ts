export type MenuItemVolume = {
  id: string;
  menu_item_id: string;
  label: string;
  volume_ml: number | null;
  price: number;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};