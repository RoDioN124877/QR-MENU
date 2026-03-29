import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { menuSectionsApi } from '../../../api/menuSectionsApi';
import { useAdminMenuSections } from '../../../hooks/useAdminMenuSections';
import { MenuSectionForm } from '../../../components/admin/MenuSectionForm/MenuSectionForm';
import {
  STORAGE_BUCKETS,
  getPublicFileUrl,
  uploadFileToBucket,
} from '../../../api/storageApi';
import { routePaths } from '../../../app/router/routePaths';
import { useNotify } from '../../../hooks/useNotify';
import type { MenuSection } from '../../../types/menu-section.types';
import styles from './AdminMenuSectionsPage.module.scss';

type FormValues = {
  title: string;
  is_active: boolean;
};

function createSectionImagePath(sectionId: string, file: File) {
  const safeName = file.name.toLowerCase().replace(/\s+/g, '-');
  return `sections/${sectionId}/${Date.now()}-${safeName}`;
}

export default function AdminMenuSectionsPage() {
  const { sections, isLoading, error, reload } = useAdminMenuSections();
  const notify = useNotify();

  const [createLoading, setCreateLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [rowLoadingId, setRowLoadingId] = useState<string | null>(null);
  const [uploadingImageId, setUploadingImageId] = useState<string | null>(null);

  const editingSection = useMemo(
    () => sections.find((section) => section.id === editingId) ?? null,
    [sections, editingId],
  );

  async function handleCreate(values: FormValues) {
    setCreateLoading(true);

    const nextSortOrder =
      sections.length > 0 ? Math.max(...sections.map((item) => item.sort_order)) + 1 : 1;

    const result = await menuSectionsApi.createSection({
      title: values.title,
      image_url: null,
      sort_order: nextSortOrder,
      is_active: values.is_active,
    });

    setCreateLoading(false);

    if (result.error) {
      notify.error(result.error);
      return;
    }

    notify.success('Раздел создан');
    await reload();
  }

  async function handleUpdate(values: FormValues) {
    if (!editingSection) {
      return;
    }

    setRowLoadingId(editingSection.id);

    const result = await menuSectionsApi.updateSection(editingSection.id, {
      title: values.title,
      image_url: editingSection.image_url,
      sort_order: editingSection.sort_order,
      is_active: values.is_active,
    });

    setRowLoadingId(null);

    if (result.error) {
      notify.error(result.error);
      return;
    }

    setEditingId(null);
    notify.success('Раздел обновлён');
    await reload();
  }

  async function handleToggle(section: MenuSection) {
    setRowLoadingId(section.id);

    const result = await menuSectionsApi.setSectionActive(section.id, !section.is_active);

    setRowLoadingId(null);

    if (result.error) {
      notify.error(result.error);
      return;
    }

    notify.success(!section.is_active ? 'Раздел включён' : 'Раздел выключен');
    await reload();
  }

  async function handleDelete(section: MenuSection) {
    const confirmed = window.confirm(`Удалить раздел "${section.title}"?`);

    if (!confirmed) {
      return;
    }

    setRowLoadingId(section.id);

    const result = await menuSectionsApi.deleteSection(section.id);

    setRowLoadingId(null);

    if (result.error) {
      notify.error(result.error);
      return;
    }

    notify.success('Раздел удалён');
    await reload();
  }

  async function handleMove(section: MenuSection, direction: 'up' | 'down') {
    const currentIndex = sections.findIndex((item) => item.id === section.id);

    if (currentIndex === -1) {
      return;
    }

    const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;

    if (targetIndex < 0 || targetIndex >= sections.length) {
      return;
    }

    const targetSection = sections[targetIndex];

    setRowLoadingId(section.id);

    const firstUpdate = await menuSectionsApi.updateSection(section.id, {
      title: section.title,
      image_url: section.image_url,
      sort_order: targetSection.sort_order,
      is_active: section.is_active,
    });

    if (firstUpdate.error) {
      setRowLoadingId(null);
      notify.error(firstUpdate.error);
      return;
    }

    const secondUpdate = await menuSectionsApi.updateSection(targetSection.id, {
      title: targetSection.title,
      image_url: targetSection.image_url,
      sort_order: section.sort_order,
      is_active: targetSection.is_active,
    });

    setRowLoadingId(null);

    if (secondUpdate.error) {
      notify.error(secondUpdate.error);
      return;
    }

    notify.success('Порядок разделов обновлён');
    await reload();
  }

  async function handleUploadImage(section: MenuSection, file: File) {
    setUploadingImageId(section.id);

    const path = createSectionImagePath(section.id, file);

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

    const updateResult = await menuSectionsApi.updateSection(section.id, {
      title: section.title,
      image_url: imageUrl,
      sort_order: section.sort_order,
      is_active: section.is_active,
    });

    setUploadingImageId(null);

    if (updateResult.error) {
      notify.error(updateResult.error);
      return;
    }

    notify.success('Картинка раздела обновлена');
    await reload();
  }

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <div className={styles.headerInfo}>
            <h1 className={styles.pageTitle}>Разделы меню</h1>
            <p className={styles.pageSubtitle}>Верхние карточки меню с картинками</p>
          </div>

          <div className={styles.headerLinks}>
            <Link to={routePaths.adminDashboard}>Назад</Link>
            <Link to={routePaths.publicMenu}>Открыть меню</Link>
          </div>
        </header>

        <section className={styles.cardSection}>
          <h2 className={styles.sectionTitle}>Создать раздел</h2>

          <MenuSectionForm
            submitText="Создать раздел"
            isLoading={createLoading}
            onSubmit={handleCreate}
          />
        </section>

        {editingSection ? (
          <section className={styles.cardSection}>
            <h2 className={styles.sectionTitle}>Редактировать раздел</h2>

            <MenuSectionForm
              key={editingSection.id}
              initialValues={{
                title: editingSection.title,
                is_active: editingSection.is_active,
              }}
              imageUrl={editingSection.image_url}
              submitText="Сохранить изменения"
              isLoading={rowLoadingId === editingSection.id}
              isUploadingImage={uploadingImageId === editingSection.id}
              onSubmit={handleUpdate}
              onUploadImage={(file) => handleUploadImage(editingSection, file)}
              onCancel={() => setEditingId(null)}
            />
          </section>
        ) : null}

        <section className={styles.cardSection}>
          <h2 className={styles.sectionTitle}>Список разделов</h2>

          {isLoading ? <div>Загрузка разделов...</div> : null}
          {error ? <div className={styles.errorText}>Ошибка: {error}</div> : null}

          {!isLoading && !error && sections.length === 0 ? (
            <div className={styles.emptyBox}>Разделов пока нет</div>
          ) : null}

          {!isLoading && !error && sections.length > 0 ? (
            <div className={styles.rows}>
              {sections.map((section, index) => {
                const isRowLoading = rowLoadingId === section.id;

                return (
                  <div key={section.id} className={styles.rowCard}>
                    <div className={styles.rowTop}>
                      <div className={styles.rowInfo}>
                        {section.image_url ? (
                          <img className={styles.preview} src={section.image_url} alt={section.title} />
                        ) : (
                          <div className={styles.placeholder}>Нет картинки</div>
                        )}

                        <strong className={styles.rowTitle}>{section.title}</strong>

                        <div className={styles.metaText}>sort_order: {section.sort_order}</div>

                        <div
                          className={`${styles.statusBadge} ${
                            section.is_active ? styles.statusActive : styles.statusInactive
                          }`}
                        >
                          {section.is_active ? 'Активен' : 'Выключен'}
                        </div>

                        <label className={styles.uploadButton}>
                          {uploadingImageId === section.id ? 'Загрузка...' : 'Загрузить картинку'}
                          <input
                            type="file"
                            accept="image/*"
                            hidden
                            onChange={async (event) => {
                              const file = event.target.files?.[0];

                              if (!file) {
                                return;
                              }

                              await handleUploadImage(section, file);
                              event.target.value = '';
                            }}
                          />
                        </label>
                      </div>

                      <div className={styles.rowActions}>
                        <button
                          type="button"
                          disabled={index === 0 || isRowLoading}
                          onClick={() => handleMove(section, 'up')}
                          className={styles.neutralButton}
                        >
                          ↑
                        </button>

                        <button
                          type="button"
                          disabled={index === sections.length - 1 || isRowLoading}
                          onClick={() => handleMove(section, 'down')}
                          className={styles.neutralButton}
                        >
                          ↓
                        </button>

                        <button
                          type="button"
                          disabled={isRowLoading}
                          onClick={() => setEditingId(section.id)}
                          className={styles.editButton}
                        >
                          Редактировать
                        </button>

                        <button
                          type="button"
                          disabled={isRowLoading}
                          onClick={() => handleToggle(section)}
                          className={styles.toggleButton}
                        >
                          {section.is_active ? 'Выключить' : 'Включить'}
                        </button>

                        <button
                          type="button"
                          disabled={isRowLoading}
                          onClick={() => handleDelete(section)}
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