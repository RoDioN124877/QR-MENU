import { useState } from 'react';
import styles from './CategoryForm.module.scss';

type CategoryFormValues = {
  title: string;
  is_active: boolean;
};

type CategoryFormProps = {
  initialValues?: CategoryFormValues;
  submitText: string;
  isLoading?: boolean;
  onSubmit: (values: CategoryFormValues) => Promise<void> | void;
  onCancel?: () => void;
};

const defaultValues: CategoryFormValues = {
  title: '',
  is_active: true,
};

export function CategoryForm({
  initialValues,
  submitText,
  isLoading = false,
  onSubmit,
  onCancel,
}: CategoryFormProps) {
  const [values, setValues] = useState<CategoryFormValues>(initialValues ?? defaultValues);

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

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <label className={styles.field}>
        <span className={styles.label}>Название категории</span>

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
          placeholder="Например: Завтраки"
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