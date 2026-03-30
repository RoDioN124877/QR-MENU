export type PromotionTargetType = 'section' | 'category' | 'item';

export type PromotionDiscountType =
  | 'percentage'
  | 'fixed_amount'
  | 'custom_label';

export type Promotion = {
  id: string;
  title: string;
  subtitle: string | null;
  image_url: string | null;
  button_text: string | null;
  link_url: string | null;
  sort_order: number;
  priority: number;
  is_active: boolean;
  starts_at: string | null;
  ends_at: string | null;
  daily_start_time: string | null;
  daily_end_time: string | null;
  discount_type: PromotionDiscountType | null;
  discount_value: number | null;
  custom_badge_text: string | null;
  custom_label_text: string | null;
  created_at: string;
  updated_at: string;
};

export type PromotionTarget = {
  id: string;
  promotion_id: string;
  target_type: PromotionTargetType;
  target_id: string;
  created_at: string;
};

export type PromotionWithTargets = Promotion & {
  targets: PromotionTarget[];
};