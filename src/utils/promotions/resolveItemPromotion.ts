import type {
    PromotionTargetType,
    PromotionWithTargets,
} from '../../types/promotion';

import { isPromotionActive } from './isPromotionActive';

type ResolveItemPromotionParams = {
    itemId: string;
    categoryId: string;
    sectionId: string;
    promotions: PromotionWithTargets[];
};

const targetWeight: Record<PromotionTargetType, number> = {
    item: 3,
    category: 2,
    section: 1,
};

type MatchCandidate = {
    promotion: PromotionWithTargets;
    matchType: PromotionTargetType;
};

export const resolveItemPromotion = ({
    itemId,
    categoryId,
    sectionId,
    promotions,
}: ResolveItemPromotionParams): PromotionWithTargets | null => {
    const candidates: MatchCandidate[] = [];

    promotions.forEach((promotion: PromotionWithTargets) => {
        if (!isPromotionActive(promotion)) return;

        let matchedType: PromotionTargetType | null = null;

        for (const target of promotion.targets) {
            if (target.target_type === 'item' && target.target_id === itemId) {
                matchedType = 'item';
                break;
            }

            if (
                target.target_type === 'category' &&
                target.target_id === categoryId &&
                matchedType == null &&
                matchedType !== 'category'
            ) {
                matchedType = 'category';
            }

            if (
                target.target_type === 'section' &&
                target.target_id === sectionId &&
                matchedType === null
            ) {
                matchedType = 'section';
            }
        }

        if (matchedType) {
            candidates.push({
                promotion,
                matchType: matchedType,
            });
        }
    });

    if (!candidates.length) return null;

    candidates.sort((a: MatchCandidate, b: MatchCandidate) => {
        const typeDiff = targetWeight[b.matchType] - targetWeight[a.matchType];
        if (typeDiff !== 0) return typeDiff;

        const priorityDiff =
            (b.promotion.priority ?? 0) - (a.promotion.priority ?? 0);
        if (priorityDiff !== 0) return priorityDiff;

        const sortOrderDiff =
            (a.promotion.sort_order ?? 0) - (b.promotion.sort_order ?? 0);
        if (sortOrderDiff !== 0) return sortOrderDiff;

        return (
            new Date(b.promotion.created_at).getTime() -
            new Date(a.promotion.created_at).getTime()
        );
    });

    return candidates[0].promotion;
};