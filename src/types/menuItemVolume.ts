export type MenuItemVolume = {
  id: string;
  menu_item_id: string;
  title: string;
  volume_value: string;
  price: number;
  old_price: number | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
};