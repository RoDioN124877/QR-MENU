import type { PromotionWithTargets } from '../../types/promotion';

type CalculatePromoPriceParams = {
  basePrice: number;
  fallbackOldPrice: number | null;
  fallbackBadgeText: string | null;
  promotion: PromotionWithTargets | null;
};

type CalculatePromoPriceResult = {
  finalPrice: number;
  displayOldPrice: number | null;
  effectiveBadgeText: string | null;
};

const roundMoney = (value: number): number => Math.round(value);

export const calculatePromoPrice = ({
  basePrice,
  fallbackOldPrice,
  fallbackBadgeText,
  promotion,
}: CalculatePromoPriceParams): CalculatePromoPriceResult => {
  if (!promotion || !promotion.discount_type) {
    return {
      finalPrice: basePrice,
      displayOldPrice: fallbackOldPrice,
      effectiveBadgeText: fallbackBadgeText,
    };
  }

  if (promotion.discount_type === 'percentage') {
    const discountValue = promotion.discount_value ?? 0;
    const discountedPrice = Math.max(
      0,
      basePrice - basePrice * (discountValue / 100),
    );

    return {
      finalPrice: roundMoney(discountedPrice),
      displayOldPrice: basePrice,
      effectiveBadgeText:
        promotion.custom_badge_text ?? `-${roundMoney(discountValue)}%`,
    };
  }

  if (promotion.discount_type === 'fixed_amount') {
    const discountValue = promotion.discount_value ?? 0;
    const discountedPrice = Math.max(0, basePrice - discountValue);

    return {
      finalPrice: roundMoney(discountedPrice),
      displayOldPrice: basePrice,
      effectiveBadgeText:
        promotion.custom_badge_text ?? `-${roundMoney(discountValue)} ₸`,
    };
  }

  return {
    finalPrice: basePrice,
    displayOldPrice: fallbackOldPrice ?? basePrice,
    effectiveBadgeText:
      promotion.custom_badge_text ??
      promotion.custom_label_text ??
      fallbackBadgeText,
  };
};