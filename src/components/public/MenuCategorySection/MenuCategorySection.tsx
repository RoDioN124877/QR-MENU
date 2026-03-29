import type { Category } from '../../../types/category.types';
import type { MenuItem } from '../../../types/menu-item.types';
import { MenuItemCard } from '../MenuItemCard/MenuItemCard';
import styles from './MenuCategorySection.module.scss';

type MenuCategorySectionProps = {
  category: Category;
  items: MenuItem[];
};

export function MenuCategorySection({ category, items }: MenuCategorySectionProps) {
  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <h2 className={styles.title}>{category.title}</h2>
      </div>

      {items.length === 0 ? (
        <div className={styles.empty}>В этой категории пока нет блюд.</div>
      ) : (
        <div className={styles.items}>
          {items.map((item) => (
            <MenuItemCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </section>
  );
}