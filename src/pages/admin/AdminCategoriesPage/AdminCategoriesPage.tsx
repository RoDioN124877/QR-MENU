import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { categoriesApi } from '../../../api/categoriesApi';
import { CategoryForm } from '../../../components/admin/CategoryForm/CategoryForm';
import { useAdminCategories } from '../../../features/categories/hooks/useAdminCategories';
import { routePaths } from '../../../app/router/routePaths';
import type { Category } from '../../../types/category.types';
import { useNotify } from '../../../hooks/useNotify';
import { useAdminMenuSections } from '../../../hooks/useAdminMenuSections';
import styles from './AdminCategoriesPage.module.scss';

type FormValues = {
  section_id: string;
  title: string;
  is_active: boolean;
};

function sortCategories(items: Category[]) {
  return [...items].sort((a, b) => a.sort_order - b.sort_order || a.title.localeCompare(b.title));
}

export default function AdminCategoriesPage() {
  const {
    categories,
    isLoading: categoriesLoading,
    error: categoriesError,
    reload,
  } = useAdminCategories();

  const {
    sections,
    isLoading: sectionsLoading,
    error: sectionsError,
  } = useAdminMenuSections();

  const notify = useNotify();

  const [createLoading, setCreateLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [rowLoadingId, setRowLoadingId] = useState<string | null>(null);

  const sortedSections = useMemo(
    () =>
      [...sections].sort(
        (a, b) => a.sort_order - b.sort_order || a.title.localeCompare(b.title),
      ),
    [sections],
  );

  const editingCategory = useMemo(
    () => categories.find((category) => category.id === editingId) ?? null,
    [categories, editingId],
  );

  const groupedCategories = useMemo(
    () =>
      sortedSections.map((section) => ({
        section,
        items: sortCategories(categories.filter((category) => category.section_id === section.id)),
      })),
    [sortedSections, categories],
  );

  const unassignedCategories = useMemo(
    () =>
      sortCategories(
        categories.filter(
          (category) =>
            !category.section_id ||
            !sortedSections.some((section) => section.id === category.section_id),
        ),
      ),
    [categories, sortedSections],
  );

  function getSectionTitle(sectionId: string | null) {
    if (!sectionId) {
      return 'Без раздела';
    }

    return sortedSections.find((section) => section.id === sectionId)?.title ?? 'Без раздела';
  }

  function getNextSortOrder(sectionId: string) {
    const siblingCategories = categories.filter((category) => category.section_id === sectionId);

    if (siblingCategories.length === 0) {
      return 1;
    }

    return Math.max(...siblingCategories.map((category) => category.sort_order)) + 1;
  }

  async function handleCreate(values: FormValues) {
    setCreateLoading(true);

    const result = await categoriesApi.createCategory({
      section_id: values.section_id,
      title: values.title,
      is_active: values.is_active,
      sort_order: getNextSortOrder(values.section_id),
    });

    setCreateLoading(false);

    if (result.error) {
      notify.error(result.error);
      return;
    }

    notify.success('Категория создана');
    await reload();
  }

  async function handleUpdate(values: FormValues) {
    if (!editingCategory) {
      return;
    }

    setRowLoadingId(editingCategory.id);

    const nextSortOrder =
      values.section_id === editingCategory.section_id
        ? editingCategory.sort_order
        : getNextSortOrder(values.section_id);

    const result = await categoriesApi.updateCategory(editingCategory.id, {
      section_id: values.section_id,
      title: values.title,
      is_active: values.is_active,
      sort_order: nextSortOrder,
    });

    setRowLoadingId(null);

    if (result.error) {
      notify.error(result.error);
      return;
    }

    setEditingId(null);
    notify.success('Категория обновлена');
    await reload();
  }

  async function handleDelete(category: Category) {
    const confirmed = window.confirm(`Удалить категорию "${category.title}"?`);

    if (!confirmed) {
      return;
    }

    setRowLoadingId(category.id);

    const result = await categoriesApi.deleteCategory(category.id);

    setRowLoadingId(null);

    if (result.error) {
      notify.error(result.error);
      return;
    }

    notify.success('Категория удалена');
    await reload();
  }

  async function handleToggle(category: Category) {
    setRowLoadingId(category.id);

    const nextActiveValue = !category.is_active;
    const result = await categoriesApi.setCategoryActive(category.id, nextActiveValue);

    setRowLoadingId(null);

    if (result.error) {
      notify.error(result.error);
      return;
    }

    notify.success(nextActiveValue ? 'Категория включена' : 'Категория выключена');
    await reload();
  }

  async function handleMove(category: Category, direction: 'up' | 'down') {
    if (!category.section_id) {
      notify.error('Сначала привяжи категорию к разделу');
      return;
    }

    const siblingCategories = sortCategories(
      categories.filter((item) => item.section_id === category.section_id),
    );

    const currentIndex = siblingCategories.findIndex((item) => item.id === category.id);

    if (currentIndex === -1) {
      return;
    }

    const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;

    if (targetIndex < 0 || targetIndex >= siblingCategories.length) {
      return;
    }

    const targetCategory = siblingCategories[targetIndex];

    setRowLoadingId(category.id);

    const firstUpdate = await categoriesApi.updateCategory(category.id, {
      section_id: category.section_id,
      title: category.title,
      is_active: category.is_active,
      sort_order: targetCategory.sort_order,
    });

    if (firstUpdate.error) {
      setRowLoadingId(null);
      notify.error(firstUpdate.error);
      return;
    }

    const secondUpdate = await categoriesApi.updateCategory(targetCategory.id, {
      section_id: targetCategory.section_id ?? category.section_id,
      title: targetCategory.title,
      is_active: targetCategory.is_active,
      sort_order: category.sort_order,
    });

    setRowLoadingId(null);

    if (secondUpdate.error) {
      notify.error(secondUpdate.error);
      return;
    }

    notify.success('Порядок категорий обновлён');
    await reload();
  }

  const pageLoading = categoriesLoading || sectionsLoading;
  const pageError = categoriesError ?? sectionsError ?? null;

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <div className={styles.headerInfo}>
            <h1 className={styles.pageTitle}>Категории</h1>
            <p className={styles.pageSubtitle}>
              Категории теперь привязываются к конкретным разделам меню
            </p>
          </div>

          <div className={styles.headerLinks}>
            <Link to={routePaths.adminDashboard}>Назад в dashboard</Link>
            <Link to={routePaths.adminMenuSections}>Разделы меню</Link>
            <Link to={routePaths.publicMenu}>Открыть меню</Link>
          </div>
        </header>

        <section className={styles.cardSection}>
          <h2 className={styles.sectionTitle}>Создать категорию</h2>

          {sortedSections.length === 0 ? (
            <div className={styles.emptyBox}>Сначала создай хотя бы один раздел меню</div>
          ) : (
            <CategoryForm
              sections={sortedSections}
              submitText="Создать категорию"
              isLoading={createLoading}
              onSubmit={handleCreate}
            />
          )}
        </section>

        {editingCategory ? (
          <section className={styles.cardSection}>
            <h2 className={styles.sectionTitle}>Редактировать категорию</h2>

            <CategoryForm
              key={editingCategory.id}
              sections={sortedSections}
              initialValues={{
                section_id: editingCategory.section_id ?? '',
                title: editingCategory.title,
                is_active: editingCategory.is_active,
              }}
              submitText="Сохранить изменения"
              isLoading={rowLoadingId === editingCategory.id}
              onSubmit={handleUpdate}
              onCancel={() => setEditingId(null)}
            />
          </section>
        ) : null}

        <section className={styles.cardSection}>
          <h2 className={styles.sectionTitle}>Категории по разделам</h2>

          {pageLoading ? <div>Загрузка категорий...</div> : null}
          {pageError ? <div className={styles.errorText}>Ошибка: {pageError}</div> : null}

          {!pageLoading && !pageError && categories.length === 0 ? (
            <div className={styles.emptyBox}>Категорий пока нет</div>
          ) : null}

          {!pageLoading && !pageError && unassignedCategories.length > 0 ? (
            <div className={styles.unassignedBlock}>
              <div className={styles.unassignedHeader}>
                <h3 className={styles.unassignedTitle}>Без раздела</h3>
                <div className={styles.orphanHint}>
                  Эти категории уже есть в базе, но не привязаны к разделу. Просто открой
                  редактирование и выбери нужный раздел.
                </div>
              </div>

              <div className={styles.sectionRows}>
                {unassignedCategories.map((category) => {
                  const isRowLoading = rowLoadingId === category.id;

                  return (
                    <div key={category.id} className={styles.rowCard}>
                      <div className={styles.rowTop}>
                        <div className={styles.rowInfo}>
                          <strong className={styles.rowTitle}>{category.title}</strong>

                          <div className={styles.metaText}>Раздел: Без раздела</div>
                          <div className={styles.metaText}>sort_order: {category.sort_order}</div>

                          <div
                            className={`${styles.statusBadge} ${
                              category.is_active ? styles.statusActive : styles.statusInactive
                            }`}
                          >
                            {category.is_active ? 'Активна' : 'Выключена'}
                          </div>
                        </div>

                        <div className={styles.rowActions}>
                          <button
                            type="button"
                            disabled={isRowLoading}
                            onClick={() => setEditingId(category.id)}
                            className={styles.editButton}
                          >
                            Редактировать
                          </button>

                          <button
                            type="button"
                            disabled={isRowLoading}
                            onClick={() => handleToggle(category)}
                            className={styles.toggleButton}
                          >
                            {category.is_active ? 'Выключить' : 'Включить'}
                          </button>

                          <button
                            type="button"
                            disabled={isRowLoading}
                            onClick={() => handleDelete(category)}
                            className={styles.deleteButton}
                          >
                            Удалить
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}

          {!pageLoading && !pageError && categories.length > 0 ? (
            <div className={styles.sectionGroups}>
              {groupedCategories.map(({ section, items }) => (
                <div key={section.id} className={styles.sectionGroup}>
                  <div className={styles.sectionGroupHeader}>
                    <div className={styles.sectionGroupInfo}>
                      <h3 className={styles.sectionGroupTitle}>{section.title}</h3>
                      <div className={styles.sectionMeta}>
                        Категорий: {items.length} • sort_order: {section.sort_order}
                      </div>
                    </div>

                    <div
                      className={`${styles.statusBadge} ${
                        section.is_active ? styles.statusActive : styles.statusInactive
                      }`}
                    >
                      {section.is_active ? 'Раздел активен' : 'Раздел выключен'}
                    </div>
                  </div>

                  {items.length === 0 ? (
                    <div className={styles.emptyBox}>В этом разделе пока нет категорий</div>
                  ) : (
                    <div className={styles.sectionRows}>
                      {items.map((category, index) => {
                        const isRowLoading = rowLoadingId === category.id;

                        return (
                          <div key={category.id} className={styles.rowCard}>
                            <div className={styles.rowTop}>
                              <div className={styles.rowInfo}>
                                <strong className={styles.rowTitle}>{category.title}</strong>

                                <div className={styles.metaText}>
                                  Раздел: {getSectionTitle(category.section_id)}
                                </div>

                                <div className={styles.metaText}>
                                  sort_order: {category.sort_order}
                                </div>

                                <div
                                  className={`${styles.statusBadge} ${
                                    category.is_active
                                      ? styles.statusActive
                                      : styles.statusInactive
                                  }`}
                                >
                                  {category.is_active ? 'Активна' : 'Выключена'}
                                </div>
                              </div>

                              <div className={styles.rowActions}>
                                <button
                                  type="button"
                                  disabled={index === 0 || isRowLoading}
                                  onClick={() => handleMove(category, 'up')}
                                  className={styles.neutralButton}
                                >
                                  ↑
                                </button>

                                <button
                                  type="button"
                                  disabled={index === items.length - 1 || isRowLoading}
                                  onClick={() => handleMove(category, 'down')}
                                  className={styles.neutralButton}
                                >
                                  ↓
                                </button>

                                <button
                                  type="button"
                                  disabled={isRowLoading}
                                  onClick={() => setEditingId(category.id)}
                                  className={styles.editButton}
                                >
                                  Редактировать
                                </button>

                                <button
                                  type="button"
                                  disabled={isRowLoading}
                                  onClick={() => handleToggle(category)}
                                  className={styles.toggleButton}
                                >
                                  {category.is_active ? 'Выключить' : 'Включить'}
                                </button>

                                <button
                                  type="button"
                                  disabled={isRowLoading}
                                  onClick={() => handleDelete(category)}
                                  className={styles.deleteButton}
                                >
                                  Удалить
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
