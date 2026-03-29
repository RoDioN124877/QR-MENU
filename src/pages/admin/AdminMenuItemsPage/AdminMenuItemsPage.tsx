import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { menuItemsApi } from '../../../api/menuItemsApi';
import { useAdminMenuItems } from '../../../features/menu-items/hooks/useAdminMenuItems';
import { useAdminCategories } from '../../../features/categories/hooks/useAdminCategories';
import { MenuItemForm } from '../../../components/admin/MenuItemForm/MenuItemForm';
import { routePaths } from '../../../app/router/routePaths';
import type { MenuItem } from '../../../types/menu-item.types';
import { formatPrice } from '../../../utils/formatPrice';
import {
  STORAGE_BUCKETS,
  createMenuItemImagePath,
  getPublicFileUrl,
  uploadFileToBucket,
} from '../../../api/storageApi';
import styles from './AdminMenuItemsPage.module.scss';

type FormValues = {
  category_id: string;
  title: string;
  description: string;
  price: number;
  is_available: boolean;
  is_active: boolean;
};

export default function AdminMenuItemsPage() {
  const {
    menuItems,
    isLoading: menuItemsLoading,
    error: menuItemsError,
    reload,
  } = useAdminMenuItems();

  const {
    categories,
    isLoading: categoriesLoading,
    error: categoriesError,
  } = useAdminCategories();

  const [createLoading, setCreateLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [rowLoadingId, setRowLoadingId] = useState<string | null>(null);
  const [uploadingImageId, setUploadingImageId] = useState<string | null>(null);
  const [pageMessage, setPageMessage] = useState<string | null>(null);

  const editingItem = useMemo(
    () => menuItems.find((item) => item.id === editingId) ?? null,
    [menuItems, editingId],
  );

  function getCategoryTitle(categoryId: string) {
    return categories.find((category) => category.id === categoryId)?.title ?? 'Без категории';
  }

  async function handleCreate(values: FormValues) {
    setPageMessage(null);
    setCreateLoading(true);

    const nextSortOrder =
      menuItems.length > 0 ? Math.max(...menuItems.map((item) => item.sort_order)) + 1 : 1;

    const result = await menuItemsApi.createMenuItem({
      category_id: values.category_id,
      title: values.title,
      description: values.description,
      price: values.price,
      image_url: null,
      is_available: values.is_available,
      is_active: values.is_active,
      sort_order: nextSortOrder,
    });

    setCreateLoading(false);

    if (result.error) {
      setPageMessage(result.error);
      return;
    }

    setPageMessage('Блюдо создано');
    await reload();
  }

  async function handleUpdate(values: FormValues) {
    if (!editingItem) {
      return;
    }

    setPageMessage(null);
    setRowLoadingId(editingItem.id);

    const result = await menuItemsApi.updateMenuItem(editingItem.id, {
      category_id: values.category_id,
      title: values.title,
      description: values.description,
      price: values.price,
      image_url: editingItem.image_url,
      is_available: values.is_available,
      is_active: values.is_active,
      sort_order: editingItem.sort_order,
    });

    setRowLoadingId(null);

    if (result.error) {
      setPageMessage(result.error);
      return;
    }

    setEditingId(null);
    setPageMessage('Блюдо обновлено');
    await reload();
  }

  async function handleDelete(item: MenuItem) {
    const confirmed = window.confirm(`Удалить блюдо "${item.title}"?`);

    if (!confirmed) {
      return;
    }

    setPageMessage(null);
    setRowLoadingId(item.id);

    const result = await menuItemsApi.deleteMenuItem(item.id);

    setRowLoadingId(null);

    if (result.error) {
      setPageMessage(result.error);
      return;
    }

    setPageMessage('Блюдо удалено');
    await reload();
  }

  async function handleToggleActive(item: MenuItem) {
    setPageMessage(null);
    setRowLoadingId(item.id);

    const nextActiveValue = !item.is_active;

    const result = await menuItemsApi.setMenuItemActive(item.id, nextActiveValue);

    setRowLoadingId(null);

    if (result.error) {
      setPageMessage(result.error);
      return;
    }

    setPageMessage(nextActiveValue ? 'Блюдо включено' : 'Блюдо выключено');
    await reload();
  }

  async function handleToggleAvailability(item: MenuItem) {
    setPageMessage(null);
    setRowLoadingId(item.id);

    const nextAvailability = !item.is_available;

    const result = await menuItemsApi.setMenuItemAvailability(item.id, nextAvailability);

    setRowLoadingId(null);

    if (result.error) {
      setPageMessage(result.error);
      return;
    }

    setPageMessage(nextAvailability ? 'Блюдо отмечено как доступное' : 'Блюдо отмечено как недоступное');
    await reload();
  }

  async function handleMove(item: MenuItem, direction: 'up' | 'down') {
    const currentIndex = menuItems.findIndex((menuItem) => menuItem.id === item.id);

    if (currentIndex === -1) {
      return;
    }

    const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;

    if (targetIndex < 0 || targetIndex >= menuItems.length) {
      return;
    }

    const targetItem = menuItems[targetIndex];

    setPageMessage(null);
    setRowLoadingId(item.id);

    const firstUpdate = await menuItemsApi.updateMenuItem(item.id, {
      category_id: item.category_id,
      title: item.title,
      description: item.description,
      price: item.price,
      image_url: item.image_url,
      is_available: item.is_available,
      is_active: item.is_active,
      sort_order: targetItem.sort_order,
    });

    if (firstUpdate.error) {
      setRowLoadingId(null);
      setPageMessage(firstUpdate.error);
      return;
    }

    const secondUpdate = await menuItemsApi.updateMenuItem(targetItem.id, {
      category_id: targetItem.category_id,
      title: targetItem.title,
      description: targetItem.description,
      price: targetItem.price,
      image_url: targetItem.image_url,
      is_available: targetItem.is_available,
      is_active: targetItem.is_active,
      sort_order: item.sort_order,
    });

    setRowLoadingId(null);

    if (secondUpdate.error) {
      setPageMessage(secondUpdate.error);
      return;
    }

    await reload();
  }

  async function handleUploadItemImage(item: MenuItem, file: File) {
    setPageMessage(null);
    setUploadingImageId(item.id);

    const path = createMenuItemImagePath(item.id, file);

    const uploadResult = await uploadFileToBucket({
      bucket: STORAGE_BUCKETS.menuItems,
      path,
      file,
    });

    if (uploadResult.error) {
      setUploadingImageId(null);
      setPageMessage(uploadResult.error);
      return;
    }

    const imageUrl = getPublicFileUrl(STORAGE_BUCKETS.menuItems, path);

    const updateResult = await menuItemsApi.updateMenuItem(item.id, {
      category_id: item.category_id,
      title: item.title,
      description: item.description,
      price: item.price,
      image_url: imageUrl,
      is_available: item.is_available,
      is_active: item.is_active,
      sort_order: item.sort_order,
    });

    setUploadingImageId(null);

    if (updateResult.error) {
      setPageMessage(updateResult.error);
      return;
    }

    setPageMessage('Изображение блюда обновлено');
    await reload();
  }

  const pageError = menuItemsError ?? categoriesError ?? null;
  const pageLoading = menuItemsLoading || categoriesLoading;

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <div className={styles.headerInfo}>
            <h1 className={styles.pageTitle}>Блюда</h1>
            <p className={styles.pageSubtitle}>Управление позициями меню</p>
          </div>

          <div className={styles.headerLinks}>
            <Link to={routePaths.adminDashboard}>Назад в dashboard</Link>
            <Link to={routePaths.publicMenu}>Открыть меню</Link>
          </div>
        </header>

        {pageMessage ? <div className={styles.messageBox}>{pageMessage}</div> : null}

        <section className={styles.cardSection}>
          <h2 className={styles.sectionTitle}>Создать блюдо</h2>

          {categories.length === 0 ? (
            <div className={styles.emptyBox}>
              Сначала создай хотя бы одну категорию
            </div>
          ) : (
            <MenuItemForm
              categories={categories}
              submitText="Создать блюдо"
              isLoading={createLoading}
              onSubmit={handleCreate}
            />
          )}
        </section>

        {editingItem ? (
          <section className={styles.cardSection}>
            <h2 className={styles.sectionTitle}>Редактировать блюдо</h2>

            <MenuItemForm
              key={editingItem.id}
              categories={categories}
              initialValues={{
                category_id: editingItem.category_id,
                title: editingItem.title,
                description: editingItem.description,
                price: editingItem.price,
                is_available: editingItem.is_available,
                is_active: editingItem.is_active,
              }}
              submitText="Сохранить изменения"
              isLoading={rowLoadingId === editingItem.id}
              onSubmit={handleUpdate}
              onCancel={() => setEditingId(null)}
            />
          </section>
        ) : null}

        <section className={styles.cardSection}>
          <h2 className={styles.sectionTitle}>Список блюд</h2>

          {pageLoading ? <div>Загрузка блюд...</div> : null}
          {pageError ? <div className={styles.errorText}>Ошибка: {pageError}</div> : null}

          {!pageLoading && !pageError && menuItems.length === 0 ? (
            <div className={styles.emptyBox}>Блюд пока нет</div>
          ) : null}

          {!pageLoading && !pageError && menuItems.length > 0 ? (
            <div className={styles.rows}>
              {menuItems.map((item, index) => {
                const isRowLoading = rowLoadingId === item.id;
                const isUploadingImage = uploadingImageId === item.id;

                return (
                  <div key={item.id} className={styles.rowCard}>
                    <div className={styles.rowTop}>
                      <div className={styles.rowInfo}>
                        <strong className={styles.rowTitle}>{item.title}</strong>

                        <div className={styles.metaText}>
                          Категория: {getCategoryTitle(item.category_id)}
                        </div>

                        <div className={styles.metaText}>
                          Цена: {formatPrice(item.price)}
                        </div>

                        <div className={styles.metaText}>
                          sort_order: {item.sort_order}
                        </div>

                        <div className={styles.description}>
                          {item.description || 'Без описания'}
                        </div>

                        {item.image_url ? (
                          <img className={styles.itemImagePreview} src={item.image_url} alt={item.title} />
                        ) : (
                          <div className={styles.imagePlaceholder}>Фото не загружено</div>
                        )}

                        <label className={styles.uploadButton}>
                          {isUploadingImage ? 'Загрузка...' : 'Загрузить фото'}
                          <input
                            type="file"
                            accept="image/*"
                            hidden
                            onChange={async (event) => {
                              const file = event.target.files?.[0];

                              if (!file) {
                                return;
                              }

                              await handleUploadItemImage(item, file);
                              event.target.value = '';
                            }}
                          />
                        </label>

                        <div className={styles.badges}>
                          <div
                            className={`${styles.badge} ${
                              item.is_active ? styles.badgeActive : styles.badgeInactive
                            }`}
                          >
                            {item.is_active ? 'Активно' : 'Выключено'}
                          </div>

                          <div
                            className={`${styles.badge} ${
                              item.is_available ? styles.badgeAvailable : styles.badgeUnavailable
                            }`}
                          >
                            {item.is_available ? 'В наличии' : 'Нет в наличии'}
                          </div>
                        </div>
                      </div>

                      <div className={styles.rowActions}>
                        <button
                          type="button"
                          disabled={index === 0 || isRowLoading}
                          onClick={() => handleMove(item, 'up')}
                          className={styles.neutralButton}
                        >
                          ↑
                        </button>

                        <button
                          type="button"
                          disabled={index === menuItems.length - 1 || isRowLoading}
                          onClick={() => handleMove(item, 'down')}
                          className={styles.neutralButton}
                        >
                          ↓
                        </button>

                        <button
                          type="button"
                          disabled={isRowLoading}
                          onClick={() => setEditingId(item.id)}
                          className={styles.editButton}
                        >
                          Редактировать
                        </button>

                        <button
                          type="button"
                          disabled={isRowLoading}
                          onClick={() => handleToggleAvailability(item)}
                          className={styles.availabilityButton}
                        >
                          {item.is_available ? 'Сделать недоступным' : 'Сделать доступным'}
                        </button>

                        <button
                          type="button"
                          disabled={isRowLoading}
                          onClick={() => handleToggleActive(item)}
                          className={styles.toggleButton}
                        >
                          {item.is_active ? 'Выключить' : 'Включить'}
                        </button>

                        <button
                          type="button"
                          disabled={isRowLoading}
                          onClick={() => handleDelete(item)}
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