import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { promotionsApi } from '../../../api/promotionsApi';
import { useAdminPromotions } from '../../../hooks/useAdminPromotions';
import { PromotionForm } from '../../../components/admin/PromotionForm/PromotionForm';
import {
  STORAGE_BUCKETS,
  getPublicFileUrl,
  uploadFileToBucket,
} from '../../../api/storageApi';
import { routePaths } from '../../../app/router/routePaths';
import { useNotify } from '../../../hooks/useNotify';
import type { Promotion } from '../../../types/promotion.types';
import styles from './AdminPromotionsPage.module.scss';

type FormValues = {
  title: string;
  subtitle: string;
  button_text: string;
  link_url: string;
  is_active: boolean;
};

function createPromotionImagePath(promotionId: string, file: File) {
  const safeName = file.name.toLowerCase().replace(/\s+/g, '-');
  return `promotions/${promotionId}/${Date.now()}-${safeName}`;
}

export default function AdminPromotionsPage() {
  const { promotions, isLoading, error, reload } = useAdminPromotions();
  const notify = useNotify();

  const [createLoading, setCreateLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [rowLoadingId, setRowLoadingId] = useState<string | null>(null);
  const [uploadingImageId, setUploadingImageId] = useState<string | null>(null);

  const editingPromotion = useMemo(
    () => promotions.find((promotion) => promotion.id === editingId) ?? null,
    [promotions, editingId],
  );

  async function handleCreate(values: FormValues) {
    setCreateLoading(true);

    const nextSortOrder =
      promotions.length > 0 ? Math.max(...promotions.map((item) => item.sort_order)) + 1 : 1;

    const result = await promotionsApi.createPromotion({
      title: values.title,
      subtitle: values.subtitle,
      image_url: null,
      button_text: values.button_text || null,
      link_url: values.link_url || null,
      sort_order: nextSortOrder,
      is_active: values.is_active,
    });

    setCreateLoading(false);

    if (result.error) {
      notify.error(result.error);
      return;
    }

    notify.success('Акция создана');
    await reload();
  }

  async function handleUpdate(values: FormValues) {
    if (!editingPromotion) {
      return;
    }

    setRowLoadingId(editingPromotion.id);

    const result = await promotionsApi.updatePromotion(editingPromotion.id, {
      title: values.title,
      subtitle: values.subtitle,
      image_url: editingPromotion.image_url,
      button_text: values.button_text || null,
      link_url: values.link_url || null,
      sort_order: editingPromotion.sort_order,
      is_active: values.is_active,
    });

    setRowLoadingId(null);

    if (result.error) {
      notify.error(result.error);
      return;
    }

    setEditingId(null);
    notify.success('Акция обновлена');
    await reload();
  }

  async function handleToggle(promotion: Promotion) {
    setRowLoadingId(promotion.id);

    const result = await promotionsApi.setPromotionActive(promotion.id, !promotion.is_active);

    setRowLoadingId(null);

    if (result.error) {
      notify.error(result.error);
      return;
    }

    notify.success(!promotion.is_active ? 'Акция включена' : 'Акция выключена');
    await reload();
  }

  async function handleDelete(promotion: Promotion) {
    const confirmed = window.confirm(`Удалить акцию "${promotion.title}"?`);

    if (!confirmed) {
      return;
    }

    setRowLoadingId(promotion.id);

    const result = await promotionsApi.deletePromotion(promotion.id);

    setRowLoadingId(null);

    if (result.error) {
      notify.error(result.error);
      return;
    }

    notify.success('Акция удалена');
    await reload();
  }

  async function handleMove(promotion: Promotion, direction: 'up' | 'down') {
    const currentIndex = promotions.findIndex((item) => item.id === promotion.id);

    if (currentIndex === -1) {
      return;
    }

    const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;

    if (targetIndex < 0 || targetIndex >= promotions.length) {
      return;
    }

    const targetPromotion = promotions[targetIndex];

    setRowLoadingId(promotion.id);

    const firstUpdate = await promotionsApi.updatePromotion(promotion.id, {
      title: promotion.title,
      subtitle: promotion.subtitle,
      image_url: promotion.image_url,
      button_text: promotion.button_text,
      link_url: promotion.link_url,
      sort_order: targetPromotion.sort_order,
      is_active: promotion.is_active,
    });

    if (firstUpdate.error) {
      setRowLoadingId(null);
      notify.error(firstUpdate.error);
      return;
    }

    const secondUpdate = await promotionsApi.updatePromotion(targetPromotion.id, {
      title: targetPromotion.title,
      subtitle: targetPromotion.subtitle,
      image_url: targetPromotion.image_url,
      button_text: targetPromotion.button_text,
      link_url: targetPromotion.link_url,
      sort_order: promotion.sort_order,
      is_active: targetPromotion.is_active,
    });

    setRowLoadingId(null);

    if (secondUpdate.error) {
      notify.error(secondUpdate.error);
      return;
    }

    notify.success('Порядок акций обновлён');
    await reload();
  }

  async function handleUploadImage(promotion: Promotion, file: File) {
    setUploadingImageId(promotion.id);

    const path = createPromotionImagePath(promotion.id, file);

    const uploadResult = await uploadFileToBucket({
      bucket: STORAGE_BUCKETS.restaurantAssets,
      path,
      file,
    });

    if (uploadResult.error) {
      setUploadingImageId(null);
      notify.error(uploadResult.error);
      return;
    }

    const imageUrl = getPublicFileUrl(STORAGE_BUCKETS.restaurantAssets, path);

    const updateResult = await promotionsApi.updatePromotion(promotion.id, {
      title: promotion.title,
      subtitle: promotion.subtitle,
      image_url: imageUrl,
      button_text: promotion.button_text,
      link_url: promotion.link_url,
      sort_order: promotion.sort_order,
      is_active: promotion.is_active,
    });

    setUploadingImageId(null);

    if (updateResult.error) {
      notify.error(updateResult.error);
      return;
    }

    notify.success('Картинка акции обновлена');
    await reload();
  }

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <div className={styles.headerInfo}>
            <h1 className={styles.pageTitle}>Акции и баннеры</h1>
            <p className={styles.pageSubtitle}>Лента промо и рекламных карточек</p>
          </div>

          <div className={styles.headerLinks}>
            <Link to={routePaths.adminDashboard}>Назад</Link>
            <Link to={routePaths.publicMenu}>Открыть меню</Link>
          </div>
        </header>

        <section className={styles.cardSection}>
          <h2 className={styles.sectionTitle}>Создать акцию</h2>

          <PromotionForm
            submitText="Создать акцию"
            isLoading={createLoading}
            onSubmit={handleCreate}
          />
        </section>

        {editingPromotion ? (
          <section className={styles.cardSection}>
            <h2 className={styles.sectionTitle}>Редактировать акцию</h2>

            <PromotionForm
              key={editingPromotion.id}
              initialValues={{
                title: editingPromotion.title,
                subtitle: editingPromotion.subtitle,
                button_text: editingPromotion.button_text ?? '',
                link_url: editingPromotion.link_url ?? '',
                is_active: editingPromotion.is_active,
              }}
              imageUrl={editingPromotion.image_url}
              submitText="Сохранить изменения"
              isLoading={rowLoadingId === editingPromotion.id}
              isUploadingImage={uploadingImageId === editingPromotion.id}
              onSubmit={handleUpdate}
              onUploadImage={(file) => handleUploadImage(editingPromotion, file)}
              onCancel={() => setEditingId(null)}
            />
          </section>
        ) : null}

        <section className={styles.cardSection}>
          <h2 className={styles.sectionTitle}>Список акций</h2>

          {isLoading ? <div>Загрузка акций...</div> : null}
          {error ? <div className={styles.errorText}>Ошибка: {error}</div> : null}

          {!isLoading && !error && promotions.length === 0 ? (
            <div className={styles.emptyBox}>Акций пока нет</div>
          ) : null}

          {!isLoading && !error && promotions.length > 0 ? (
            <div className={styles.rows}>
              {promotions.map((promotion, index) => {
                const isRowLoading = rowLoadingId === promotion.id;

                return (
                  <div key={promotion.id} className={styles.rowCard}>
                    <div className={styles.rowTop}>
                      <div className={styles.rowInfo}>
                        {promotion.image_url ? (
                          <img className={styles.preview} src={promotion.image_url} alt={promotion.title} />
                        ) : (
                          <div className={styles.placeholder}>Нет картинки</div>
                        )}

                        <strong className={styles.rowTitle}>{promotion.title}</strong>

                        <div className={styles.metaText}>{promotion.subtitle}</div>

                        <div className={styles.metaText}>
                          Кнопка: {promotion.button_text || '—'}
                        </div>

                        <div className={styles.metaText}>
                          Ссылка: {promotion.link_url || '—'}
                        </div>

                        <div className={styles.metaText}>sort_order: {promotion.sort_order}</div>

                        <div
                          className={`${styles.statusBadge} ${
                            promotion.is_active ? styles.statusActive : styles.statusInactive
                          }`}
                        >
                          {promotion.is_active ? 'Активна' : 'Выключена'}
                        </div>

                        <label className={styles.uploadButton}>
                          {uploadingImageId === promotion.id ? 'Загрузка...' : 'Загрузить картинку'}
                          <input
                            type="file"
                            accept="image/*"
                            hidden
                            onChange={async (event) => {
                              const file = event.target.files?.[0];

                              if (!file) {
                                return;
                              }

                              await handleUploadImage(promotion, file);
                              event.target.value = '';
                            }}
                          />
                        </label>
                      </div>

                      <div className={styles.rowActions}>
                        <button
                          type="button"
                          disabled={index === 0 || isRowLoading}
                          onClick={() => handleMove(promotion, 'up')}
                          className={styles.neutralButton}
                        >
                          ↑
                        </button>

                        <button
                          type="button"
                          disabled={index === promotions.length - 1 || isRowLoading}
                          onClick={() => handleMove(promotion, 'down')}
                          className={styles.neutralButton}
                        >
                          ↓
                        </button>

                        <button
                          type="button"
                          disabled={isRowLoading}
                          onClick={() => setEditingId(promotion.id)}
                          className={styles.editButton}
                        >
                          Редактировать
                        </button>

                        <button
                          type="button"
                          disabled={isRowLoading}
                          onClick={() => handleToggle(promotion)}
                          className={styles.toggleButton}
                        >
                          {promotion.is_active ? 'Выключить' : 'Включить'}
                        </button>

                        <button
                          type="button"
                          disabled={isRowLoading}
                          onClick={() => handleDelete(promotion)}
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