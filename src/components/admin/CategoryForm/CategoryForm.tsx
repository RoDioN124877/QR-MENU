import { useState } from 'react';
import type { MenuSection } from '../../../types/menu-section.types';
import styles from './CategoryForm.module.scss';

type CategoryFormValues = {
  section_id: string;
  title: string;
  is_active: boolean;
};

type CategoryFormProps = {
  sections: MenuSection[];
  initialValues?: CategoryFormValues;
  submitText: string;
  isLoading?: boolean;
  onSubmit: (values: CategoryFormValues) => Promise<void> | void;
  onCancel?: () => void;
};

const defaultValues: CategoryFormValues = {
  section_id: '',
  title: '',
  is_active: true,
};

export function CategoryForm({
  sections,
  initialValues,
  submitText,
  isLoading = false,
  onSubmit,
  onCancel,
}: CategoryFormProps) {
  const [values, setValues] = useState<CategoryFormValues>(
    initialValues ?? {
      ...defaultValues,
      section_id: sections[0]?.id ?? '',
    },
  );

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const normalizedTitle = values.title.trim();

    if (!values.section_id || !normalizedTitle) {
      return;
    }

    await onSubmit({
      section_id: values.section_id,
      title: normalizedTitle,
      is_active: values.is_active,
    });
  }

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <label className={styles.field}>
        <span className={styles.label}>Раздел меню</span>

        <select
          className={styles.input}
          value={values.section_id}
          onChange={(event) =>
            setValues((prev) => ({
              ...prev,
              section_id: event.target.value,
            }))
          }
        >
          <option value="">Выбери раздел</option>

          {sections.map((section) => (
            <option key={section.id} value={section.id}>
              {section.title}
            </option>
          ))}
        </select>
      </label>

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
