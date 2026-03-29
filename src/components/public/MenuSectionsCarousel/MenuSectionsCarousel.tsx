import type { MenuSection } from '../../../types/menu-section.types';
import styles from './MenuSectionsCarousel.module.scss';

type MenuSectionsCarouselProps = {
  sections: MenuSection[];
  activeSectionId: string | null;
  onSelectSection: (sectionId: string) => void;
};

export function MenuSectionsCarousel({
  sections,
  activeSectionId,
  onSelectSection,
}: MenuSectionsCarouselProps) {
  if (sections.length === 0) {
    return null;
  }

  return (
    <section className={styles.section}>
      <div className={styles.scroller}>
        {sections.map((section) => {
          const isActive = section.id === activeSectionId;

          return (
            <button
              key={section.id}
              type="button"
              className={`${styles.card} ${isActive ? styles.active : ''}`}
              onClick={() => onSelectSection(section.id)}
            >
              {section.image_url ? (
                <img className={styles.image} src={section.image_url} alt={section.title} />
              ) : (
                <div className={styles.imagePlaceholder}>{section.title.slice(0, 1)}</div>
              )}

              <span className={styles.title}>{section.title}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}