import { Link } from 'react-router-dom';
import { usePublicHomeData } from '../../../hooks/usePublicHomeData';
import { PageTransition } from '../../../components/public/PageTransition/PageTransition';
import { SiteFooter } from '../../../components/public/SiteFooter/SiteFooter';
import type { MenuSection } from '../../../types/publicMenu';
import type { PromotionWithTargets } from '../../../types/promotion';
import styles from './PublicHomePage.module.scss';

const getMapHref = (mapUrl: string | null, address: string | null) => {
    if (mapUrl && mapUrl.trim()) return mapUrl;
    if (address && address.trim()) {
        return `https://2gis.kz/search/${encodeURIComponent(address)}`;
    }
    return null;
};

export default function PublicHomePage() {
    const { data, isLoading, error } = usePublicHomeData();

    if (isLoading) {
        return <div className={styles.state}>Загрузка...</div>;
    }

    if (error || !data) {
        return <div className={styles.state}>{error ?? 'Ошибка загрузки'}</div>;
    }

    const { settings, promotions, sections } = data;
    const mapHref = getMapHref(settings?.map_url ?? null, settings?.address ?? null);

    return (
        <PageTransition>
            <div className={styles.page}>
                <section
                    className={styles.hero}
                    style={{
                        backgroundImage: settings?.cover_url
                            ? `linear-gradient(180deg, rgba(0,0,0,.28), rgba(0,0,0,.72)), url(${settings.cover_url})`
                            : undefined,
                    }}
                >
                    <div className={styles.heroInner}>
                        {settings?.logo_url ? (
                            <img
                                className={styles.logo}
                                src={settings.logo_url}
                                alt={settings.name ?? 'logo'}
                            />
                        ) : null}

                        <div className={styles.heroContent}>
                            <span className={styles.overline}>Главное меню</span>
                            <h1 className={styles.title}>{settings?.name ?? 'Restaurant'}</h1>

                            <div className={styles.actions}>
                                <Link to="/menu" className={styles.primaryButton}>
                                    Открыть меню
                                </Link>

                                {mapHref ? (
                                    <a
                                        href={mapHref}
                                        target="_blank"
                                        rel="noreferrer"
                                        className={styles.secondaryButton}
                                    >
                                        Как нас найти
                                    </a>
                                ) : null}
                            </div>
                        </div>
                    </div>
                </section>

                <section className={styles.infoGrid}>
                    <div className={styles.infoCard}>
                        <div className={styles.infoLabel}>Адрес</div>
                        <div className={styles.infoValue}>{settings?.address ?? '—'}</div>
                    </div>

                    <div className={styles.infoCard}>
                        <div className={styles.infoLabel}>Режим работы</div>
                        <div className={styles.infoValue}>{settings?.working_hours ?? '—'}</div>
                    </div>

                    <div className={styles.infoCard}>
                        <div className={styles.infoLabel}>Контакты</div>
                        <div className={styles.infoValue}>{settings?.phone ?? '—'}</div>
                    </div>
                </section>

                <section className={styles.socialSection}>
                    <div className={styles.sectionHead}>
                        <h2>Ссылки</h2>
                    </div>

                    <div className={styles.socialLinks}>
                        {settings?.map_url ? (
                            <a
                                href={settings.map_url}
                                target="_blank"
                                rel="noreferrer"
                                className={styles.socialLink}
                            >
                                2ГИС / Карта
                            </a>
                        ) : null}

                        {settings?.instagram_url ? (
                            <a
                                href={settings.instagram_url}
                                target="_blank"
                                rel="noreferrer"
                                className={styles.socialLink}
                            >
                                Instagram
                            </a>
                        ) : null}

                        {settings?.whatsapp_url ? (
                            <a
                                href={settings.whatsapp_url}
                                target="_blank"
                                rel="noreferrer"
                                className={styles.socialLink}
                            >
                                WhatsApp
                            </a>
                        ) : null}

                        {settings?.telegram_url ? (
                            <a
                                href={settings.telegram_url}
                                target="_blank"
                                rel="noreferrer"
                                className={styles.socialLink}
                            >
                                Telegram
                            </a>
                        ) : null}

                        {settings?.website_url ? (
                            <a
                                href={settings.website_url}
                                target="_blank"
                                rel="noreferrer"
                                className={styles.socialLink}
                            >
                                Сайт
                            </a>
                        ) : null}
                    </div>
                </section>

                <section className={styles.section}>
                    <div className={styles.sectionHead}>
                        <h2>Акции и предложения</h2>
                        <Link to="/menu" className={styles.inlineLink}>
                            Ко всем блюдам
                        </Link>
                    </div>

                    <div className={styles.promoGrid}>
                        {promotions.map((promotion: PromotionWithTargets) => (
                            <article key={promotion.id} className={styles.promoCard}>
                                {promotion.image_url ? (
                                    <img
                                        src={promotion.image_url}
                                        alt={promotion.title}
                                        className={styles.promoImage}
                                    />
                                ) : null}

                                <div className={styles.promoBody}>
                                    <div className={styles.promoBadge}>
                                        {promotion.custom_badge_text ??
                                            promotion.custom_label_text ??
                                            'Акция'}
                                    </div>

                                    <h3>{promotion.title}</h3>
                                    {promotion.subtitle ? <p>{promotion.subtitle}</p> : null}

                                    <Link to="/menu" className={styles.promoButton}>
                                        {promotion.button_text ?? 'Смотреть меню'}
                                    </Link>
                                </div>
                            </article>
                        ))}
                    </div>
                </section>

                <section className={styles.section}>
                    <div className={styles.sectionHead}>
                        <h2>Разделы меню</h2>
                    </div>

                    <div className={styles.sectionsGrid}>
                        {sections.map((section: MenuSection) => (
                            <Link key={section.id} to="/menu" className={styles.sectionCard}>
                                {section.image_url ? (
                                    <img
                                        src={section.image_url}
                                        alt={section.title}
                                        className={styles.sectionImage}
                                    />
                                ) : null}

                                <div className={styles.sectionOverlay}>
                                    <span>{section.title}</span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>

                <SiteFooter settings={settings} />
            </div>
        </PageTransition>
    );
};