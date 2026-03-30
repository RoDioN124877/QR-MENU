import type { PromotionWithTargets } from './promotion';
import type { MenuItemVolume } from './menuItemVolume';

export type RestaurantSettings = {
  id: string;
  name: string;
  description: string | null;
  address: string | null;
  phone: string | null;
  whatsapp: string | null;
  instagram: string | null;
  work_hours: string | null;
  logo_url: string | null;
  cover_url: string | null;
  currency: string;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

export type MenuItem = {
  volumes: MenuItemVolume[];
  id: string;
  category_id: string;
  title: string;
  description: string | null;
  price: number;
  old_price: number | null;
  badge: string | null;
  image_url: string | null;
  weight_value?: string | null;
  is_available: boolean;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  menu_item_volumes?: MenuItemVolume[];
  menu_item_sizes?: MenuItemVolume[];
};

export type Category = {
  id: string;
  section_id: string;
  title: string;
  description?: string | null;
  image_url?: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  menu_items: MenuItem[];
};

export type MenuSection = {
  id: string;
  title: string;
  subtitle?: string | null;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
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