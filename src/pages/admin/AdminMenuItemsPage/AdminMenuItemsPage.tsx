import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../../api/supabase';
import { MenuItemVolumesEditor } from '../../../components/admin/MenuItemVolumesEditor/MenuItemVolumesEditor';
import { routePaths } from '../../../app/router/routePaths';
import styles from './AdminMenuItemsPage.module.scss';

type MenuSection = {
  id: string;
  title: string;
  subtitle: string | null;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
};

type Category = {
  id: string;
  section_id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
};

type MenuItem = {
  id: string;
  category_id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  badge: string | null;
  price: number;
  old_price: number | null;
  weight_value: string | null;
  calories: number | null;
  proteins: number | null;
  fats: number | null;
  carbs: number | null;
  cooking_time_minutes: number | null;
  spicy_level: number;
  is_hit: boolean;
  is_new: boolean;
  is_vegetarian: boolean;
  is_available: boolean;
  is_active: boolean;
  sort_order: number;
  created_at: string;
};

type MenuItemWithMeta = MenuItem & {
  categoryTitle: string;
  sectionTitle: string;
};

type MenuItemFormState = {
  category_id: string;
  title: string;
  description: string;
  price: string;
  old_price: string;
  badge: string;
  weight_value: string;
  image_url: string;
  is_available: boolean;
  is_active: boolean;
  sort_order: string;
};

const emptyForm: MenuItemFormState = {
  category_id: '',
  title: '',
  description: '',
  price: '',
  old_price: '',
  badge: '',
  weight_value: '',
  image_url: '',
  is_available: true,
  is_active: true,
  sort_order: '0',
};

const badgeOptions = [
  { value: '', label: 'Без бейджа' },
  { value: 'Хит', label: 'Хит' },
  { value: 'Новинка', label: 'Новинка' },
  { value: 'Острое', label: 'Острое' },
  { value: 'Топ', label: 'Топ' },
];

function slugifyFileName(value: string) {
  return value
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9\-_.а-яё]/gi, '')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function formatPrice(value: number) {
  return `${new Intl.NumberFormat('ru-RU').format(value)} ₸`;
}

function mapItemToForm(item: MenuItem): MenuItemFormState {
  return {
    category_id: item.category_id,
    title: item.title,
    description: item.description ?? '',
    price: String(item.price ?? ''),
    old_price: item.old_price !== null ? String(item.old_price) : '',
    badge: item.badge ?? '',
    weight_value: item.weight_value ?? '',
    image_url: item.image_url ?? '',
    is_available: item.is_available,
    is_active: item.is_active,
    sort_order: String(item.sort_order ?? 0),
  };
}

export default function AdminMenuItemsPage() {
  const [sections, setSections] = useState<MenuSection[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [form, setForm] = useState<MenuItemFormState>(emptyForm);
  const [search, setSearch] = useState('');

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    const [sectionsResult, categoriesResult, itemsResult] = await Promise.all([
      supabase.from('menu_sections').select('*').order('sort_order', { ascending: true }),
      supabase.from('categories').select('*').order('sort_order', { ascending: true }),
      supabase.from('menu_items').select('*').order('sort_order', { ascending: true }),
    ]);

    const firstError = sectionsResult.error ?? categoriesResult.error ?? itemsResult.error;

    if (firstError) {
      setError(firstError.message);
      setIsLoading(false);
      return;
    }

    setSections((sectionsResult.data ?? []) as MenuSection[]);
    setCategories((categoriesResult.data ?? []) as Category[]);
    setItems((itemsResult.data ?? []) as MenuItem[]);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const sortedSections = useMemo(
    () => [...sections].sort((a, b) => a.sort_order - b.sort_order),
    [sections],
  );

  const categoriesGroupedBySection = useMemo(() => {
    return sortedSections
      .map((section) => ({
        section,
        categories: categories
          .filter((category) => category.section_id === section.id)
          .sort((a, b) => a.sort_order - b.sort_order),
      }))
      .filter((group) => group.categories.length > 0);
  }, [sortedSections, categories]);

  const itemsWithMeta = useMemo<MenuItemWithMeta[]>(() => {
    const prepared = items
      .map((item) => {
        const category = categories.find((currentCategory) => currentCategory.id === item.category_id);
        const section = sections.find((currentSection) => currentSection.id === category?.section_id);

        return {
          ...item,
          categoryTitle: category?.title ?? 'Без категории',
          sectionTitle: section?.title ?? 'Без раздела',
        };
      })
      .sort((a, b) => a.sort_order - b.sort_order);

    const normalizedSearch = search.trim().toLowerCase();

    if (!normalizedSearch) {
      return prepared;
    }

    return prepared.filter((item) => {
      return (
        item.title.toLowerCase().includes(normalizedSearch) ||
        (item.description ?? '').toLowerCase().includes(normalizedSearch) ||
        item.categoryTitle.toLowerCase().includes(normalizedSearch) ||
        item.sectionTitle.toLowerCase().includes(normalizedSearch) ||
        (item.badge ?? '').toLowerCase().includes(normalizedSearch)
      );
    });
  }, [items, categories, sections, search]);

  function resetForm() {
    setEditingItemId(null);
    setForm(emptyForm);
    setError(null);
    setSuccessMessage(null);
  }

  function startEdit(item: MenuItem) {
    setEditingItemId(item.id);
    setError(null);
    setSuccessMessage(null);
    setForm(mapItemToForm(item));

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  }

  function updateForm<K extends keyof MenuItemFormState>(key: K, value: MenuItemFormState[K]) {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  }

  async function handleImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setError(null);
    setSuccessMessage(null);
    setIsUploadingImage(true);

    const extension = file.name.split('.').pop()?.toLowerCase() ?? 'jpg';
    const baseName =
      slugifyFileName(form.title || file.name.replace(/\.[^/.]+$/, '')) || 'menu-item';
    const filePath = `items/${Date.now()}-${baseName}.${extension}`;

    const { error: uploadError } = await supabase.storage.from('menu-items').upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
    });

    if (uploadError) {
      setError(uploadError.message);
      setIsUploadingImage(false);
      event.target.value = '';
      return;
    }

    const { data } = supabase.storage.from('menu-items').getPublicUrl(filePath);

    updateForm('image_url', data.publicUrl);
    setSuccessMessage('Картинка загружена');
    setIsUploadingImage(false);
    event.target.value = '';
  }

  function removeImage() {
    updateForm('image_url', '');
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setError(null);
    setSuccessMessage(null);

    if (!form.category_id) {
      setError('Выбери категорию');
      setIsSaving(false);
      return;
    }

    if (!form.title.trim()) {
      setError('Введи название блюда');
      setIsSaving(false);
      return;
    }

    if (!form.price.trim()) {
      setError('Введи цену');
      setIsSaving(false);
      return;
    }

    const parsedPrice = Number(form.price);
    const parsedOldPrice = form.old_price.trim() ? Number(form.old_price) : null;
    const parsedSortOrder = Number(form.sort_order || 0);

    if (Number.isNaN(parsedPrice)) {
      setError('Цена должна быть числом');
      setIsSaving(false);
      return;
    }

    if (parsedOldPrice !== null && Number.isNaN(parsedOldPrice)) {
      setError('Старая цена должна быть числом');
      setIsSaving(false);
      return;
    }

    if (Number.isNaN(parsedSortOrder)) {
      setError('Порядок должен быть числом');
      setIsSaving(false);
      return;
    }

    const nextSortOrder =
      items.length > 0 ? Math.max(...items.map((item) => item.sort_order)) + 1 : 1;

    const payload = {
      category_id: form.category_id,
      title: form.title.trim(),
      description: form.description.trim() || null,
      price: parsedPrice,
      old_price: parsedOldPrice,
      badge: form.badge.trim() || null,
      weight_value: form.weight_value.trim() || null,
      image_url: form.image_url.trim() || null,
      is_available: form.is_available,
      is_active: form.is_active,
      sort_order: editingItemId ? parsedSortOrder : nextSortOrder,
    };

    if (editingItemId) {
      const { data: updatedItemData, error: updateError } = await supabase
        .from('menu_items')
        .update(payload)
        .eq('id', editingItemId)
        .select('*')
        .single();

      if (updateError) {
        setError(updateError.message);
        setIsSaving(false);
        return;
      }

      const updatedItem = updatedItemData as MenuItem;
      setForm(mapItemToForm(updatedItem));
      setSuccessMessage('Блюдо обновлено');
    } else {
      const { data: insertedItemData, error: insertError } = await supabase
        .from('menu_items')
        .insert({
          id: crypto.randomUUID(),
          ...payload,
          created_at: new Date().toISOString(),
        })
        .select('*')
        .single();

      if (insertError) {
        setError(insertError.message);
        setIsSaving(false);
        return;
      }

      const createdItem = insertedItemData as MenuItem;
      setEditingItemId(createdItem.id);
      setForm(mapItemToForm(createdItem));
      setSuccessMessage('Блюдо создано');
    }

    await loadData();
    setIsSaving(false);
  }

  async function handleDelete(itemId: string) {
    const confirmed = window.confirm('Удалить это блюдо?');

    if (!confirmed) {
      return;
    }

    setError(null);
    setSuccessMessage(null);

    const { error: deleteError } = await supabase.from('menu_items').delete().eq('id', itemId);

    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    if (editingItemId === itemId) {
      resetForm();
    }

    setSuccessMessage('Блюдо удалено');
    await loadData();
  }

  async function moveItem(itemId: string, direction: 'up' | 'down') {
    const currentIndex = itemsWithMeta.findIndex((item) => item.id === itemId);

    if (currentIndex === -1) {
      return;
    }

    const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;

    if (targetIndex < 0 || targetIndex >= itemsWithMeta.length) {
      return;
    }

    const current = itemsWithMeta[currentIndex];
    const target = itemsWithMeta[targetIndex];

    const { error: firstError } = await supabase
      .from('menu_items')
      .update({ sort_order: target.sort_order })
      .eq('id', current.id);

    if (firstError) {
      setError(firstError.message);
      return;
    }

    const { error: secondError } = await supabase
      .from('menu_items')
      .update({ sort_order: current.sort_order })
      .eq('id', target.id);

    if (secondError) {
      setError(secondError.message);
      return;
    }

    if (editingItemId === current.id) {
      updateForm('sort_order', String(target.sort_order));
    }

    if (editingItemId === target.id) {
      updateForm('sort_order', String(current.sort_order));
    }

    await loadData();
  }

  if (isLoading) {
    return <div className={styles.state}>Загрузка блюд...</div>;
  }

  return (
    <div className={styles.page}>
      <div className={styles.headerLinks}>
        <Link to={routePaths.adminDashboard}>Назад в dashboard</Link>
        <Link to={routePaths.publicMenu}>Открыть меню</Link>
      </div>

      <div className={styles.layout}>
        <aside className={styles.sidebar}>
          <div className={styles.sidebarInner}>
            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <div>
                  <h1 className={styles.title}>
                    {editingItemId ? 'Редактирование блюда' : 'Новое блюдо'}
                  </h1>
                  <div className={styles.subtitle}>
                    Категория, цена, бейдж, картинка, порядок и объёмы
                  </div>
                </div>

                <button type="button" onClick={resetForm} className={styles.secondaryButton}>
                  Сбросить
                </button>
              </div>

              <form onSubmit={handleSubmit} className={styles.form}>
                <label className={styles.field}>
                  <span className={styles.label}>Категория</span>
                  <select
                    value={form.category_id}
                    onChange={(event) => updateForm('category_id', event.target.value)}
                    className={styles.input}
                  >
                    <option value="">Выбери категорию</option>

                    {categoriesGroupedBySection.map((group) => (
                      <optgroup key={group.section.id} label={group.section.title}>
                        {group.categories.map((category) => (
                          <option key={category.id} value={category.id}>
                            {group.section.title} / {category.title}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </label>

                <label className={styles.field}>
                  <span className={styles.label}>Название</span>
                  <input
                    value={form.title}
                    onChange={(event) => updateForm('title', event.target.value)}
                    placeholder="Например, Классик бургер"
                    className={styles.input}
                  />
                </label>

                <label className={styles.field}>
                  <span className={styles.label}>Описание</span>
                  <textarea
                    value={form.description}
                    onChange={(event) => updateForm('description', event.target.value)}
                    placeholder="Описание блюда"
                    rows={4}
                    className={styles.textarea}
                  />
                </label>

                <label className={styles.field}>
                  <span className={styles.label}>Цена</span>
                  <input
                    type="number"
                    value={form.price}
                    onChange={(event) => updateForm('price', event.target.value)}
                    placeholder="0"
                    className={styles.input}
                  />
                </label>

                <label className={styles.field}>
                  <span className={styles.label}>Старая цена</span>
                  <input
                    type="number"
                    value={form.old_price}
                    onChange={(event) => updateForm('old_price', event.target.value)}
                    placeholder="Необязательно"
                    className={styles.input}
                  />
                </label>

                <label className={styles.field}>
                  <span className={styles.label}>Бейдж</span>
                  <select
                    value={form.badge}
                    onChange={(event) => updateForm('badge', event.target.value)}
                    className={styles.input}
                  >
                    {badgeOptions.map((option) => (
                      <option key={option.value || 'empty'} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className={styles.field}>
                  <span className={styles.label}>Вес / объём основного блюда</span>
                  <input
                    value={form.weight_value}
                    onChange={(event) => updateForm('weight_value', event.target.value)}
                    placeholder="Например, 350 г"
                    className={styles.input}
                  />
                </label>

                <label className={styles.field}>
                  <span className={styles.label}>Порядок</span>
                  <div className={styles.sortControl}>
                    <input
                      type="number"
                      value={form.sort_order}
                      onChange={(event) => updateForm('sort_order', event.target.value)}
                      placeholder="0"
                      className={styles.input}
                    />

                    {editingItemId ? (
                      <div className={styles.orderButtons}>
                        <button
                          type="button"
                          onClick={() => void moveItem(editingItemId, 'up')}
                          className={styles.orderButton}
                          title="Поднять выше"
                        >
                          ↑
                        </button>

                        <button
                          type="button"
                          onClick={() => void moveItem(editingItemId, 'down')}
                          className={styles.orderButton}
                          title="Опустить ниже"
                        >
                          ↓
                        </button>
                      </div>
                    ) : null}
                  </div>
                </label>

                <div className={styles.field}>
                  <span className={styles.label}>Картинка</span>

                  <div className={styles.imageUploadBox}>
                    <label className={styles.uploadButton}>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className={styles.hiddenFileInput}
                      />
                      {isUploadingImage ? 'Загрузка...' : 'Загрузить файл'}
                    </label>

                    {form.image_url ? (
                      <button
                        type="button"
                        onClick={removeImage}
                        className={styles.removeImageButton}
                      >
                        Убрать картинку
                      </button>
                    ) : null}
                  </div>

                  {form.image_url ? (
                    <div className={styles.previewWrap}>
                      <img
                        key={`${editingItemId ?? 'new'}-${form.image_url}`}
                        src={form.image_url}
                        alt={form.title || 'Превью'}
                        className={styles.previewImage}
                      />
                    </div>
                  ) : (
                    <div className={styles.imagePlaceholder}>Картинка не выбрана</div>
                  )}
                </div>

                <div className={styles.field}>
                  <span className={styles.label}>Статусы</span>

                  <div className={styles.checkboxRow}>
                    <label className={styles.checkbox}>
                      <input
                        type="checkbox"
                        checked={form.is_available}
                        onChange={(event) => updateForm('is_available', event.target.checked)}
                      />
                      <span>Доступно</span>
                    </label>

                    <label className={styles.checkbox}>
                      <input
                        type="checkbox"
                        checked={form.is_active}
                        onChange={(event) => updateForm('is_active', event.target.checked)}
                      />
                      <span>Активно</span>
                    </label>
                  </div>
                </div>

                {error ? <div className={styles.errorBox}>{error}</div> : null}
                {successMessage ? <div className={styles.successBox}>{successMessage}</div> : null}

                <button type="submit" disabled={isSaving} className={styles.primaryButton}>
                  {isSaving
                    ? 'Сохранение...'
                    : editingItemId
                      ? 'Сохранить изменения'
                      : 'Создать блюдо'}
                </button>
              </form>

              {editingItemId ? (
                <div className={styles.volumesBlock}>
                  <MenuItemVolumesEditor menuItemId={editingItemId} />
                </div>
              ) : (
                <div className={styles.helperText}>
                  Сначала создай блюдо, потом можно будет добавлять объёмы.
                </div>
              )}
            </div>
          </div>
        </aside>

        <section className={styles.content}>
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <div>
                <h2 className={styles.title}>Блюда</h2>
                <div className={styles.subtitle}>Всего: {itemsWithMeta.length}</div>
              </div>

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Поиск по названию, категории, разделу"
                className={styles.searchInput}
              />
            </div>

            {itemsWithMeta.length === 0 ? (
              <div className={styles.emptyState}>Блюд пока нет</div>
            ) : (
              <div className={styles.itemsList}>
                {itemsWithMeta.map((item) => (
                  <div key={item.id} className={styles.itemCard}>
                    <div className={styles.itemMain}>
                      <div className={styles.itemImageWrap}>
                        {item.image_url ? (
                          <img
                            src={item.image_url}
                            alt={item.title}
                            className={styles.itemImage}
                          />
                        ) : (
                          <div className={styles.itemImagePlaceholder}>Нет фото</div>
                        )}
                      </div>

                      <div className={styles.itemInfo}>
                        <div className={styles.itemTopRow}>
                          <h3 className={styles.itemTitle}>{item.title}</h3>

                          <div className={styles.itemBadges}>
                            {item.badge ? (
                              <span className={styles.badgeChip}>{item.badge}</span>
                            ) : null}

                            {!item.is_available ? (
                              <span className={styles.disabledChip}>Недоступно</span>
                            ) : null}

                            {!item.is_active ? (
                              <span className={styles.disabledChip}>Неактивно</span>
                            ) : null}
                          </div>
                        </div>

                        <div className={styles.itemMeta}>
                          <span>{item.sectionTitle}</span>
                          <span>•</span>
                          <span>{item.categoryTitle}</span>
                          <span>•</span>
                          <span>Порядок: {item.sort_order}</span>
                        </div>

                        {item.description ? (
                          <div className={styles.itemDescription}>{item.description}</div>
                        ) : null}

                        <div className={styles.itemBottomRow}>
                          <div className={styles.itemPriceWrap}>
                            <span className={styles.itemPrice}>{formatPrice(item.price)}</span>

                            {item.old_price ? (
                              <span className={styles.itemOldPrice}>
                                {formatPrice(item.old_price)}
                              </span>
                            ) : null}

                            {item.weight_value ? (
                              <span className={styles.itemWeight}>{item.weight_value}</span>
                            ) : null}
                          </div>

                          <div className={styles.itemActions}>
                            <button
                              type="button"
                              onClick={() => startEdit(item)}
                              className={styles.secondaryButton}
                            >
                              Изменить
                            </button>

                            <button
                              type="button"
                              onClick={() => void handleDelete(item.id)}
                              className={styles.dangerButton}
                            >
                              Удалить
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}