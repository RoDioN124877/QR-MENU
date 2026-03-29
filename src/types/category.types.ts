export type Category = {
  id: string;
  section_id: string | null;
  title: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};