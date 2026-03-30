import type { PromotionWithTargets } from '../../types/promotion';

const parseTimeToMinutes = (value: string): number => {
  const [hours, minutes] = value.slice(0, 5).split(':').map(Number);
  return hours * 60 + minutes;
};

export const isPromotionActive = (
  promotion: PromotionWithTargets,
  now: Date = new Date(),
): boolean => {
  if (!promotion.is_active) return false;

  if (promotion.starts_at) {
    const startsAt = new Date(promotion.starts_at);
    if (now < startsAt) return false;
  }

  if (promotion.ends_at) {
    const endsAt = new Date(promotion.ends_at);
    if (now > endsAt) return false;
  }

  if (promotion.daily_start_time && promotion.daily_end_time) {
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const startMinutes = parseTimeToMinutes(promotion.daily_start_time);
    const endMinutes = parseTimeToMinutes(promotion.daily_end_time);

    if (startMinutes <= endMinutes) {
      if (currentMinutes < startMinutes || currentMinutes > endMinutes) {
        return false;
      }
    } else {
      const isInsideCrossMidnight =
        currentMinutes >= startMinutes || currentMinutes <= endMinutes;

      if (!isInsideCrossMidnight) {
        return false;
      }
    }
  }

  return true;
};