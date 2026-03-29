import { useState } from 'react';
import styles from './MenuSectionForm.module.scss';

type MenuSectionFormValues = {
  title: string;
  is_active: boolean;
};

type MenuSectionFormProps = {
  initialValues?: MenuSectionFormValues;
  imageUrl?: string | null;
  submitText: string;
  isLoading?: boolean;
  isUploadingImage?: boolean;
  onSubmit: (values: MenuSectionFormValues) => Promise<void> | void;
  onUploadImage?: (file: File) => Promise<void> | void;
  onCancel?: () => void;
};

const defaultValues: MenuSectionFormValues = {
  title: '',
  is_active: true,
};

export function MenuSectionForm({
  initialValues,
  imageUrl,
  submitText,
  isLoading = false,
  isUploadingImage = false,
  onSubmit,
  onUploadImage,
  onCancel,
}: MenuSectionFormProps) {
  const [values, setValues] = useState<MenuSectionFormValues>(initialValues ?? defaultValues);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const normalizedTitle = values.title.trim();

    if (!normalizedTitle) {
      return;
    }

    await onSubmit({
      title: normalizedTitle,
      is_active: values.is_active,
    });
  }

  async function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file || !onUploadImage) {
      return;
    }

    await onUploadImage(file);
    event.target.value = '';
  }

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <div className={styles.mediaBlock}>
        {imageUrl ? (
          <img className={styles.preview} src={imageUrl} alt="Section" />
        ) : (
          <div className={styles.placeholder}>Картинка не загружена</div>
        )}

        {onUploadImage ? (
          <label className={styles.uploadButton}>
            {isUploadingImage ? 'Загрузка...' : 'Загрузить картинку'}
            <input type="file" accept="image/*" hidden onChange={handleImageChange} />
          </label>
        ) : null}
      </div>

      <label className={styles.field}>
        <span className={styles.label}>Название раздела</span>
        <input
          className={styles.input}
          type="text"
          value={values.title}
          onChange={(event) =>
            setValues((prev) => ({
              ...prev,
              title: event.target.value,
            }))
          }
          placeholder="Например: Основное меню"
        />
      </label>

      <label className={styles.checkboxRow}>
        <input
          type="checkbox"
          checked={values.is_active}
          onChange={(event) =>
            setValues((prev) => ({
              ...prev,
              is_active: event.target.checked,
            }))
          }
        />
        <span>Активен</span>
      </label>

      <div className={styles.actions}>
        <button className={styles.submitButton} type="submit" disabled={isLoading}>
          {isLoading ? 'Сохраняем...' : submitText}
        </button>

        {onCancel ? (
          <button className={styles.cancelButton} type="button" onClick={onCancel}>
            Отмена
          </button>
        ) : null}
      </div>
    </form>
  );
}