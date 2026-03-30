import type { PromotionWithTargets } from './promotion';
import type { MenuItemVolume } from './menuItemVolume';

export type RestaurantSettings = {
  id: string;
  name: string;
  logo_url: string | null;
  cover_url: string | null;
  address: string | null;
  phone: string | null;
  working_hours: string | null;
  is_published: boolean;
  map_url: string | null;
  instagram_url: string | null;
  whatsapp_url: string | null;
  telegram_url: string | null;
  website_url: string | null;
  created_at: string;
  updated_at: string;
};

export type MenuItem = {
  id: string;
  category_id: string;
  title: string;
  description: string | null;
  price: number;
  old_price: number | null;
  badge_text: string | null;
  image_url: string | null;
  is_available: boolean;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  menu_item_volumes?: MenuItemVolume[];
};

export type Category = {
  id: string;
  section_id: string;
  title: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  menu_items: MenuItem[];
};

export type MenuSection = {
  id: string;
  title: string;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  categories: Category[];
};

export type CatalogMenuItemView = {
  id: string;
  section_id: string;
  category_id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  is_available: boolean;
  base_price: number;
  final_price: number;
  display_old_price: number | null;
  effective_badge_text: string | null;
  applied_promotion: PromotionWithTargets | null;
  volumes: MenuItemVolume[];
};

export type CatalogCategoryView = Omit<Category, 'menu_items'> & {
  menu_items: CatalogMenuItemView[];
};

export type CatalogSectionView = Omit<MenuSection, 'categories'> & {
  categories: CatalogCategoryView[];
};

export type PublicHomeData = {
  settings: RestaurantSettings | null;
  sections: MenuSection[];
  promotions: PromotionWithTargets[];
};

export type PublicMenuData = {
  settings: RestaurantSettings | null;
  sections: CatalogSectionView[];
  promotions: PromotionWithTargets[];
};