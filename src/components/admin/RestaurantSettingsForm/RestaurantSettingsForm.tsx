import { useState } from 'react';
import styles from './RestaurantSettingsForm.module.scss';

type RestaurantSettingsFormValues = {
  name: string;
  address: string;
  phone: string;
  gis_link: string;
  working_hours: string;
  is_published: boolean;
};

type RestaurantSettingsFormProps = {
  initialValues: RestaurantSettingsFormValues;
  logoUrl: string | null;
  coverUrl: string | null;
  isSaving?: boolean;
  isUploadingLogo?: boolean;
  isUploadingCover?: boolean;
  onSubmit: (values: RestaurantSettingsFormValues) => Promise<void> | void;
  onUploadLogo: (file: File) => Promise<void> | void;
  onUploadCover: (file: File) => Promise<void> | void;
};

export function RestaurantSettingsForm({
  initialValues,
  logoUrl,
  coverUrl,
  isSaving = false,
  isUploadingLogo = false,
  isUploadingCover = false,
  onSubmit,
  onUploadLogo,
  onUploadCover,
}: RestaurantSettingsFormProps) {
  const [values, setValues] = useState<RestaurantSettingsFormValues>(initialValues);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    await onSubmit({
      name: values.name.trim(),
      address: values.address.trim(),
      phone: values.phone.trim(),
      gis_link: values.gis_link.trim(),
      working_hours: values.working_hours.trim(),
      is_published: values.is_published,
    });
  }

  async function handleLogoChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    await onUploadLogo(file);

    event.target.value = '';
  }

  async function handleCoverChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    await onUploadCover(file);

    event.target.value = '';
  }

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <div className={styles.mediaGrid}>
        <div className={styles.mediaCard}>
          <div className={styles.mediaTitle}>Логотип</div>

          {logoUrl ? (
            <img className={styles.logoPreview} src={logoUrl} alt="Логотип ресторана" />
          ) : (
            <div className={styles.mediaPlaceholder}>Логотип не загружен</div>
          )}

          <label className={styles.uploadButton}>
            {isUploadingLogo ? 'Загрузка...' : 'Загрузить логотип'}
            <input type="file" accept="image/*" hidden onChange={handleLogoChange} />
          </label>
        </div>

        <div className={styles.mediaCard}>
          <div className={styles.mediaTitle}>Обложка</div>

          {coverUrl ? (
            <img className={styles.coverPreview} src={coverUrl} alt="Обложка ресторана" />
          ) : (
            <div className={styles.mediaPlaceholder}>Обложка не загружена</div>
          )}

          <label className={styles.uploadButton}>
            {isUploadingCover ? 'Загрузка...' : 'Загрузить обложку'}
            <input type="file" accept="image/*" hidden onChange={handleCoverChange} />
          </label>
        </div>
      </div>

      <label className={styles.field}>
        <span className={styles.label}>Название ресторана</span>
        <input
          className={styles.input}
          type="text"
          value={values.name}
          onChange={(event) =>
            setValues((prev) => ({
              ...prev,
              name: event.target.value,
            }))
          }
        />
      </label>

      <label className={styles.field}>
        <span className={styles.label}>Адрес</span>
        <input
          className={styles.input}
          type="text"
          value={values.address}
          onChange={(event) =>
            setValues((prev) => ({
              ...prev,
              address: event.target.value,
            }))
          }
        />
      </label>

      <label className={styles.field}>
        <span className={styles.label}>Телефон</span>
        <input
          className={styles.input}
          type="text"
          value={values.phone}
          onChange={(event) =>
            setValues((prev) => ({
              ...prev,
              phone: event.target.value,
            }))
          }
        />
      </label>
      <label className={styles.field}>
        <span className={styles.label}>сылка на 2гис</span>
        <input
          className={styles.input}
          type="text"
          value={values.gis_link}
          onChange={(event) =>
            setValues((prev) => ({
              ...prev,
              gis_link: event.target.value,
            }))
          }
        />
      </label>

      <label className={styles.field}>
        <span className={styles.label}>График работы</span>
        <input
          className={styles.input}
          type="text"
          value={values.working_hours}
          onChange={(event) =>
            setValues((prev) => ({
              ...prev,
              working_hours: event.target.value,
            }))
          }
        />
      </label>

      <label className={styles.checkboxRow}>
        <input
          type="checkbox"
          checked={values.is_published}
          onChange={(event) =>
            setValues((prev) => ({
              ...prev,
              is_published: event.target.checked,
            }))
          }
        />
        <span>Меню опубликовано</span>
      </label>

      <div className={styles.actions}>
        <button className={styles.submitButton} type="submit" disabled={isSaving}>
          {isSaving ? 'Сохраняем...' : 'Сохранить настройки'}
        </button>
      </div>
    </form>
  );
}