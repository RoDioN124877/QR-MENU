import { useState } from 'react';
import { Link } from 'react-router-dom';
import { restaurantApi } from '../../../api/restaurantApi';
import {
  STORAGE_BUCKETS,
  createRestaurantAssetPath,
  getPublicFileUrl,
  uploadFileToBucket,
} from '../../../api/storageApi';
import { useAdminRestaurantSettings } from '../../../features/restaurant/hooks/useAdminRestaurantSettings';
import { RestaurantSettingsForm } from '../../../components/admin/RestaurantSettingsForm/RestaurantSettingsForm';
import { routePaths } from '../../../app/router/routePaths';
import styles from './AdminRestaurantPage.module.scss';

export default function AdminRestaurantPage() {
  const { restaurant, isLoading, error, reload } = useAdminRestaurantSettings();

  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [isUploadingCover, setIsUploadingCover] = useState(false);
  const [pageMessage, setPageMessage] = useState<string | null>(null);

  async function handleSave(values: {
    name: string;
    address: string;
    phone: string;
    working_hours: string;
    is_published: boolean;
  }) {
    if (!restaurant) {
      return;
    }

    setPageMessage(null);
    setIsSaving(true);

    const result = await restaurantApi.updateSettings({
      id: restaurant.id,
      name: values.name,
      address: values.address,
      phone: values.phone,
      working_hours: values.working_hours,
      is_published: values.is_published,
      logo_url: restaurant.logo_url,
      cover_url: restaurant.cover_url,
    });

    setIsSaving(false);

    if (result.error) {
      setPageMessage(result.error);
      return;
    }

    setPageMessage('Настройки ресторана сохранены');
    await reload();
  }

  async function handleUploadLogo(file: File) {
    if (!restaurant) {
      return;
    }

    setPageMessage(null);
    setIsUploadingLogo(true);

    const path = createRestaurantAssetPath('logo', file);

    const uploadResult = await uploadFileToBucket({
      bucket: STORAGE_BUCKETS.restaurantAssets,
      path,
      file,
    });

    if (uploadResult.error) {
      setIsUploadingLogo(false);
      setPageMessage(uploadResult.error);
      return;
    }

    const logoUrl = getPublicFileUrl(STORAGE_BUCKETS.restaurantAssets, path);

    const updateResult = await restaurantApi.updateSettings({
      id: restaurant.id,
      name: restaurant.name,
      address: restaurant.address,
      phone: restaurant.phone,
      working_hours: restaurant.working_hours,
      is_published: restaurant.is_published,
      logo_url: logoUrl,
      cover_url: restaurant.cover_url,
    });

    setIsUploadingLogo(false);

    if (updateResult.error) {
      setPageMessage(updateResult.error);
      return;
    }

    setPageMessage('Логотип обновлён');
    await reload();
  }

  async function handleUploadCover(file: File) {
    if (!restaurant) {
      return;
    }

    setPageMessage(null);
    setIsUploadingCover(true);

    const path = createRestaurantAssetPath('cover', file);

    const uploadResult = await uploadFileToBucket({
      bucket: STORAGE_BUCKETS.restaurantAssets,
      path,
      file,
    });

    if (uploadResult.error) {
      setIsUploadingCover(false);
      setPageMessage(uploadResult.error);
      return;
    }

    const coverUrl = getPublicFileUrl(STORAGE_BUCKETS.restaurantAssets, path);

    const updateResult = await restaurantApi.updateSettings({
      id: restaurant.id,
      name: restaurant.name,
      address: restaurant.address,
      phone: restaurant.phone,
      working_hours: restaurant.working_hours,
      is_published: restaurant.is_published,
      logo_url: restaurant.logo_url,
      cover_url: coverUrl,
    });

    setIsUploadingCover(false);

    if (updateResult.error) {
      setPageMessage(updateResult.error);
      return;
    }

    setPageMessage('Обложка обновлена');
    await reload();
  }

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <div className={styles.headerInfo}>
            <h1 className={styles.pageTitle}>Ресторан</h1>
            <p className={styles.pageSubtitle}>Настройки ресторана и публичной страницы</p>
          </div>

          <div className={styles.headerLinks}>
            <Link to={routePaths.adminDashboard}>Назад в dashboard</Link>
            <Link to={routePaths.publicMenu}>Открыть меню</Link>
          </div>
        </header>

        {pageMessage ? <div className={styles.messageBox}>{pageMessage}</div> : null}

        <section className={styles.cardSection}>
          <h2 className={styles.sectionTitle}>Настройки ресторана</h2>

          {isLoading ? <div>Загрузка настроек...</div> : null}
          {error ? <div className={styles.errorText}>Ошибка: {error}</div> : null}

          {!isLoading && !error && !restaurant ? (
            <div className={styles.emptyBox}>Запись ресторана не найдена</div>
          ) : null}

          {!isLoading && !error && restaurant ? (
            <RestaurantSettingsForm
              key={restaurant.id}
              initialValues={{
                name: restaurant.name,
                address: restaurant.address,
                phone: restaurant.phone,
                working_hours: restaurant.working_hours,
                is_published: restaurant.is_published,
              }}
              logoUrl={restaurant.logo_url}
              coverUrl={restaurant.cover_url}
              isSaving={isSaving}
              isUploadingLogo={isUploadingLogo}
              isUploadingCover={isUploadingCover}
              onSubmit={handleSave}
              onUploadLogo={handleUploadLogo}
              onUploadCover={handleUploadCover}
            />
          ) : null}
        </section>
      </div>
    </div>
  );
}