import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { categoriesApi } from '../../../api/categoriesApi';
import { CategoryForm } from '../../../components/admin/CategoryForm/CategoryForm';
import { useAdminCategories } from '../../../features/categories/hooks/useAdminCategories';
import { routePaths } from '../../../app/router/routePaths';
import type { Category } from '../../../types/category.types';
import styles from './AdminCategoriesPage.module.scss';
import { useNotify } from '../../../hooks/useNotify';

type FormValues = {
  title: string;
  is_active: boolean;
};

export default function AdminCategoriesPage() {
  const { categories, isLoading, error, reload } = useAdminCategories();
  const notify = useNotify();

  const [createLoading, setCreateLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [rowLoadingId, setRowLoadingId] = useState<string | null>(null);

  const editingCategory = useMemo(
    () => categories.find((category) => category.id === editingId) ?? null,
    [categories, editingId],
  );

  async function handleCreate(values: FormValues) {
    setCreateLoading(true);

    const nextSortOrder =
      categories.length > 0 ? Math.max(...categories.map((item) => item.sort_order)) + 1 : 1;

    const result = await categoriesApi.createCategory({
      title: values.title,
      is_active: values.is_active,
      sort_order: nextSortOrder,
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

    const result = await categoriesApi.updateCategory(editingCategory.id, {
      title: values.title,
      is_active: values.is_active,
      sort_order: editingCategory.sort_order,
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
    const currentIndex = categories.findIndex((item) => item.id === category.id);

    if (currentIndex === -1) {
      return;
    }

    const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;

    if (targetIndex < 0 || targetIndex >= categories.length) {
      return;
    }

    const targetCategory = categories[targetIndex];

    setRowLoadingId(category.id);

    const firstUpdate = await categoriesApi.updateCategory(category.id, {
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

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <div className={styles.headerInfo}>
            <h1 className={styles.pageTitle}>Категории</h1>
            <p className={styles.pageSubtitle}>Управление категориями меню ресторана</p>
          </div>

          <div className={styles.headerLinks}>
            <Link to={routePaths.adminDashboard}>Назад в dashboard</Link>
            <Link to={routePaths.publicMenu}>Открыть меню</Link>
          </div>
        </header>

        <section className={styles.cardSection}>
          <h2 className={styles.sectionTitle}>Создать категорию</h2>

          <CategoryForm
            submitText="Создать категорию"
            isLoading={createLoading}
            onSubmit={handleCreate}
          />
        </section>

        {editingCategory ? (
          <section className={styles.cardSection}>
            <h2 className={styles.sectionTitle}>Редактировать категорию</h2>

            <CategoryForm
              key={editingCategory.id}
              initialValues={{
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
          <h2 className={styles.sectionTitle}>Список категорий</h2>

          {isLoading ? <div>Загрузка категорий...</div> : null}
          {error ? <div className={styles.errorText}>Ошибка: {error}</div> : null}

          {!isLoading && !error && categories.length === 0 ? (
            <div className={styles.emptyBox}>Категорий пока нет</div>
          ) : null}

          {!isLoading && !error && categories.length > 0 ? (
            <div className={styles.rows}>
              {categories.map((category, index) => {
                const isRowLoading = rowLoadingId === category.id;

                return (
                  <div key={category.id} className={styles.rowCard}>
                    <div className={styles.rowTop}>
                      <div className={styles.rowInfo}>
                        <strong className={styles.rowTitle}>{category.title}</strong>

                        <div className={styles.sortText}>
                          sort_order: {category.sort_order}
                        </div>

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
                          disabled={index === 0 || isRowLoading}
                          onClick={() => handleMove(category, 'up')}
                          className={styles.neutralButton}
                        >
                          ↑
                        </button>

                        <button
                          type="button"
                          disabled={index === categories.length - 1 || isRowLoading}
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
          ) : null}
        </section>
      </div>
    </div>
  );
}