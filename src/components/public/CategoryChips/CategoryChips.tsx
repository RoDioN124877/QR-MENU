import type { Category } from '../../../types/category.types';
import styles from './CategoryChips.module.scss';

type CategoryChipsProps = {
  categories: Category[];
  activeCategoryId: string | null;
  onSelectCategory: (categoryId: string) => void;
};

export function CategoryChips({
  categories,
  activeCategoryId,
  onSelectCategory,
}: CategoryChipsProps) {
  if (categories.length === 0) {
    return null;
  }

  return (
    <section className={styles.section}>
      <div className={styles.scroller}>
        {categories.map((category) => {
          const isActive = category.id === activeCategoryId;

          return (
            <button
              key={category.id}
              type="button"
              className={`${styles.chip} ${isActive ? styles.active : ''}`}
              onClick={() => onSelectCategory(category.id)}
            >
              {category.title}
            </button>
          );
        })}
      </div>
    </section>
  );
}