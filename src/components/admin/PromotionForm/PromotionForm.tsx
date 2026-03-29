import { useState } from 'react';
import styles from './PromotionForm.module.scss';

type PromotionFormValues = {
  title: string;
  subtitle: string;
  button_text: string;
  link_url: string;
  is_active: boolean;
};

type PromotionFormProps = {
  initialValues?: PromotionFormValues;
  imageUrl?: string | null;
  submitText: string;
  isLoading?: boolean;
  isUploadingImage?: boolean;
  onSubmit: (values: PromotionFormValues) => Promise<void> | void;
  onUploadImage?: (file: File) => Promise<void> | void;
  onCancel?: () => void;
};

const defaultValues: PromotionFormValues = {
  title: '',
  subtitle: '',
  button_text: '',
  link_url: '',
  is_active: true,
};

export function PromotionForm({
  initialValues,
  imageUrl,
  submitText,
  isLoading = false,
  isUploadingImage = false,
  onSubmit,
  onUploadImage,
  onCancel,
}: PromotionFormProps) {
  const [values, setValues] = useState<PromotionFormValues>(initialValues ?? defaultValues);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const normalizedTitle = values.title.trim();

    if (!normalizedTitle) {
      return;
    }

    await onSubmit({
      title: normalizedTitle,
      subtitle: values.subtitle.trim(),
      button_text: values.button_text.trim(),
      link_url: values.link_url.trim(),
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
          <img className={styles.preview} src={imageUrl} alt="Promotion" />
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
        <span className={styles.label}>Заголовок</span>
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
        />
      </label>

      <label className={styles.field}>
        <span className={styles.label}>Подзаголовок</span>
        <textarea
          className={styles.textarea}
          value={values.subtitle}
          onChange={(event) =>
            setValues((prev) => ({
              ...prev,
              subtitle: event.target.value,
            }))
          }
        />
      </label>

      <label className={styles.field}>
        <span className={styles.label}>Текст кнопки</span>
        <input
          className={styles.input}
          type="text"
          value={values.button_text}
          onChange={(event) =>
            setValues((prev) => ({
              ...prev,
              button_text: event.target.value,
            }))
          }
          placeholder="Например: Подробнее"
        />
      </label>

      <label className={styles.field}>
        <span className={styles.label}>Ссылка</span>
        <input
          className={styles.input}
          type="text"
          value={values.link_url}
          onChange={(event) =>
            setValues((prev) => ({
              ...prev,
              link_url: event.target.value,
            }))
          }
          placeholder="/"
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
        <span>Активна</span>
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