import styles from './SiteFooter.module.scss';
import type { RestaurantSettings } from '../../../types/publicMenu';

type Props = {
  settings: RestaurantSettings | null;
};

type FooterLink = {
  label: string;
  href: string;
};

export const SiteFooter = ({ settings }: Props) => {
  if (!settings) return null;

  const links: FooterLink[] = [
    settings.map_url
      ? {
          label: '2ГИС / Карта',
          href: settings.map_url,
        }
      : null,
    settings.instagram_url
      ? {
          label: 'Instagram',
          href: settings.instagram_url,
        }
      : null,
    settings.whatsapp_url
      ? {
          label: 'WhatsApp',
          href: settings.whatsapp_url,
        }
      : null,
    settings.telegram_url
      ? {
          label: 'Telegram',
          href: settings.telegram_url,
        }
      : null,
    settings.website_url
      ? {
          label: 'Сайт',
          href: settings.website_url,
        }
      : null,
  ].filter((item): item is FooterLink => item !== null);

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.left}>
          <div className={styles.brand}>{settings.name}</div>

          <div className={styles.meta}>
            {settings.address ? <div>{settings.address}</div> : null}
            {settings.working_hours ? <div>{settings.working_hours}</div> : null}
            {settings.phone ? <div>{settings.phone}</div> : null}
          </div>
        </div>

        <div className={styles.right}>
          {links.length > 0 ? (
            <div className={styles.links}>
              {links.map((link: FooterLink) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className={styles.link}
                >
                  {link.label}
                </a>
              ))}
            </div>
          ) : null}

          <div className={styles.copy}>
            © {new Date().getFullYear()} {settings.name}
          </div>
        </div>
      </div>
    </footer>
  );
};