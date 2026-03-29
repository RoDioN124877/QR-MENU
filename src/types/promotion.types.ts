export type Promotion = {
  id: string;
  title: string;
  subtitle: string;
  image_url: string | null;
  button_text: string | null;
  link_url: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};