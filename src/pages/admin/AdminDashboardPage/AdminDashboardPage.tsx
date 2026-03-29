import { Link, useNavigate } from 'react-router-dom';
import { routePaths } from '../../../app/router/routePaths';
import { useAuthStore } from '../../../features/auth/store/authStore';
import styles from './AdminDashboardPage.module.scss';

export default function AdminDashboardPage() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate(routePaths.adminLogin, { replace: true });
  }

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.hero}>
          <h1 className={styles.title}>Панель управления</h1>
          <p className={styles.subtitle}>Ты вошёл как: {user?.email}</p>
        </div>

        <div className={styles.grid}>
          <Link to={routePaths.adminRestaurant} className={styles.card}>
            <h3>Ресторан</h3>
            <p>Название, адрес, график, логотип и обложка</p>
          </Link>

          <Link to={routePaths.adminMenuSections} className={styles.card}>
            <h3>Разделы меню</h3>
            <p>Верхние карточки меню, картинки и порядок</p>
          </Link>

          <Link to={routePaths.adminCategories} className={styles.card}>
            <h3>Категории</h3>
            <p>Внутренние категории внутри разделов</p>
          </Link>

          <Link to={routePaths.adminMenuItems} className={styles.card}>
            <h3>Блюда</h3>
            <p>Состав, цена, фото, доступность, скидки</p>
          </Link>

          <Link to={routePaths.adminPromotions} className={styles.card}>
            <h3>Акции и баннеры</h3>
            <p>Промо-карточки и рекламная лента</p>
          </Link>

          <Link to={routePaths.publicMenu} className={styles.card}>
            <h3>Публичная страница</h3>
            <p>Открыть меню так, как его видит гость</p>
          </Link>
        </div>

        <div className={styles.actions}>
          <button className={styles.logoutButton} onClick={handleLogout}>
            Выйти
          </button>
        </div>
      </div>
    </div>
  );
}