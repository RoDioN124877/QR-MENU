export type RestaurantSettings = {
  id: string;
  name: string;
  logo_url: string | null;
  cover_url: string | null;
  address: string;
  phone: string;
  gis_link: string;
  working_hours: string;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};