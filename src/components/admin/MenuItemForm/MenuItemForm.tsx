import { useState } from 'react';
import type { Category } from '../../../types/category.types';
import styles from './MenuItemForm.module.scss';

type MenuItemFormValues = {
  category_id: string;
  title: string;
  description: string;
  price: number;
  is_available: boolean;
  is_active: boolean;
};

type MenuItemFormProps = {
  categories: Category[];
  initialValues?: MenuItemFormValues;
  submitText: string;
  isLoading?: boolean;
  onSubmit: (values: MenuItemFormValues) => Promise<void> | void;
  onCancel?: () => void;
};

const defaultValues: MenuItemFormValues = {
  category_id: '',
  title: '',
  description: '',
  price: 0,
  is_available: true,
  is_active: true,
};

export function MenuItemForm({
  categories,
  initialValues,
  submitText,
  isLoading = false,
  onSubmit,
  onCancel,
}: MenuItemFormProps) {
  const [values, setValues] = useState<MenuItemFormValues>(
    initialValues ?? {
      ...defaultValues,
      category_id: categories[0]?.id ?? '',
    },
  );

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const normalizedTitle = values.title.trim();
    const normalizedDescription = values.description.trim();

    if (!values.category_id || !normalizedTitle) {
      return;
    }

    await onSubmit({
      category_id: values.category_id,
      title: normalizedTitle,
      description: normalizedDescription,
      price: Number(values.price) || 0,
      is_available: values.is_available,
      is_active: values.is_active,
    });
  }

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <label className={styles.field}>
        <span className={styles.label}>Категория</span>
        <select
          className={styles.input}
          value={values.category_id}
          onChange={(event) =>
            setValues((prev) => ({
              ...prev,
              category_id: event.target.value,
            }))
          }
        >
          <option value="">Выбери категорию</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.title}
            </option>
          ))}
        </select>
      </label>

      <label className={styles.field}>
        <span className={styles.label}>Название блюда</span>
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
          placeholder="Например: Бургер"
        />
      </label>

      <label className={styles.field}>
        <span className={styles.label}>Описание</span>
        <textarea
          className={styles.textarea}
          value={values.description}
          onChange={(event) =>
            setValues((prev) => ({
              ...prev,
              description: event.target.value,
            }))
          }
          placeholder="Краткое описание блюда"
        />
      </label>

      <label className={styles.field}>
        <span className={styles.label}>Цена</span>
        <input
          className={styles.input}
          type="number"
          min="0"
          step="1"
          value={values.price}
          onChange={(event) =>
            setValues((prev) => ({
              ...prev,
              price: Number(event.target.value),
            }))
          }
          placeholder="Например: 2500"
        />
      </label>

      <label className={styles.checkboxRow}>
        <input
          type="checkbox"
          checked={values.is_available}
          onChange={(event) =>
            setValues((prev) => ({
              ...prev,
              is_available: event.target.checked,
            }))
          }
        />
        <span>В наличии</span>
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
        <span>Активно</span>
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