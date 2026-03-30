import * as React from 'react';
import { useEffect, useState } from 'react';
import { supabase } from '../../../api/supabase';
import type { RestaurantSettings } from '../../../types/publicMenu';

type FormState = {
  name: string;
  logo_url: string;
  cover_url: string;
  address: string;
  phone: string;
  working_hours: string;
  is_published: boolean;
  map_url: string;
  instagram_url: string;
  whatsapp_url: string;
  telegram_url: string;
  website_url: string;
};

const emptyForm: FormState = {
  name: '',
  logo_url: '',
  cover_url: '',
  address: '',
  phone: '',
  working_hours: '',
  is_published: true,
  map_url: '',
  instagram_url: '',
  whatsapp_url: '',
  telegram_url: '',
  website_url: '',
};

export const AdminRestaurantSettingsPage = () => {
  const [form, setForm] = useState<FormState>(emptyForm);
  const [rowId, setRowId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      setMessage(null);

      const { data, error } = await supabase
        .from('restaurant_settings')
        .select('*')
        .limit(1)
        .maybeSingle<RestaurantSettings>();

      if (error) {
        setMessage(error.message);
        setIsLoading(false);
        return;
      }

      if (data) {
        setRowId(data.id);
        setForm({
          name: data.name ?? '',
          logo_url: data.logo_url ?? '',
          cover_url: data.cover_url ?? '',
          address: data.address ?? '',
          phone: data.phone ?? '',
          working_hours: data.working_hours ?? '',
          is_published: data.is_published ?? true,
          map_url: data.map_url ?? '',
          instagram_url: data.instagram_url ?? '',
          whatsapp_url: data.whatsapp_url ?? '',
          telegram_url: data.telegram_url ?? '',
          website_url: data.website_url ?? '',
        });
      }

      setIsLoading(false);
    };

    void load();
  }, []);

  const handleInputChange =
    (field: keyof FormState) =>
    (
      event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ): void => {
      const nextValue =
        event.target instanceof HTMLInputElement && event.target.type === 'checkbox'
          ? event.target.checked
          : event.target.value;

      setForm((prev: FormState) => ({
        ...prev,
        [field]: nextValue,
      }));
    };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    event.preventDefault();
    setIsSaving(true);
    setMessage(null);

    const payload = {
      name: form.name.trim(),
      logo_url: form.logo_url.trim() || null,
      cover_url: form.cover_url.trim() || null,
      address: form.address.trim() || null,
      phone: form.phone.trim() || null,
      working_hours: form.working_hours.trim() || null,
      is_published: form.is_published,
      map_url: form.map_url.trim() || null,
      instagram_url: form.instagram_url.trim() || null,
      whatsapp_url: form.whatsapp_url.trim() || null,
      telegram_url: form.telegram_url.trim() || null,
      website_url: form.website_url.trim() || null,
      updated_at: new Date().toISOString(),
    };

    if (rowId) {
      const { error } = await supabase
        .from('restaurant_settings')
        .update(payload)
        .eq('id', rowId);

      if (error) {
        setMessage(error.message);
        setIsSaving(false);
        return;
      }
    } else {
      const { data, error } = await supabase
        .from('restaurant_settings')
        .insert({
          ...payload,
          created_at: new Date().toISOString(),
        })
        .select('id')
        .single();

      if (error) {
        setMessage(error.message);
        setIsSaving(false);
        return;
      }

      setRowId(data.id);
    }

    setMessage('Настройки сохранены');
    setIsSaving(false);
  };

  if (isLoading) {
    return <div style={{ padding: 24 }}>Загрузка...</div>;
  }

  return (
    <div style={{ padding: 24, maxWidth: 920 }}>
      <h1 style={{ marginBottom: 24 }}>Настройки ресторана</h1>

      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 16 }}>
        <input
          value={form.name}
          onChange={handleInputChange('name')}
          placeholder="Название"
        />

        <input
          value={form.logo_url}
          onChange={handleInputChange('logo_url')}
          placeholder="Logo URL"
        />

        <input
          value={form.cover_url}
          onChange={handleInputChange('cover_url')}
          placeholder="Cover URL"
        />

        <input
          value={form.address}
          onChange={handleInputChange('address')}
          placeholder="Адрес"
        />

        <input
          value={form.phone}
          onChange={handleInputChange('phone')}
          placeholder="Телефон"
        />

        <input
          value={form.working_hours}
          onChange={handleInputChange('working_hours')}
          placeholder="График работы"
        />

        <input
          value={form.map_url}
          onChange={handleInputChange('map_url')}
          placeholder="Ссылка на 2ГИС / Google Maps"
        />

        <input
          value={form.instagram_url}
          onChange={handleInputChange('instagram_url')}
          placeholder="Ссылка на Instagram"
        />

        <input
          value={form.whatsapp_url}
          onChange={handleInputChange('whatsapp_url')}
          placeholder="Ссылка на WhatsApp"
        />

        <input
          value={form.telegram_url}
          onChange={handleInputChange('telegram_url')}
          placeholder="Ссылка на Telegram"
        />

        <input
          value={form.website_url}
          onChange={handleInputChange('website_url')}
          placeholder="Ссылка на сайт"
        />

        <label style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <input
            type="checkbox"
            checked={form.is_published}
            onChange={handleInputChange('is_published')}
          />
          Опубликовано
        </label>

        <button type="submit" disabled={isSaving} style={{ height: 44 }}>
          {isSaving ? 'Сохранение...' : 'Сохранить'}
        </button>

        {message ? <div>{message}</div> : null}
      </form>
    </div>
  );
};