import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { routePaths } from './routePaths';
import { useAuthStore } from '../../features/auth/store/authStore';
import { useState } from 'react';
import type { ReactNode } from 'react';
import MenuPage from '../../pages/public/MenuPage/MenuPage';
import AdminCategoriesPage from '../../pages/admin/AdminCategoriesPage/AdminCategoriesPage';
import AdminMenuItemsPage from '../../pages/admin/AdminMenuItemsPage/AdminMenuItemsPage';
import AdminRestaurantPage from '../../pages/admin/AdminRestaurantPage/AdminRestaurantPage';
import AdminDashboardPage from '../../pages/admin/AdminDashboardPage/AdminDashboardPage';
import AdminMenuSectionsPage from '../../pages/admin/AdminMenuSectionsPage/AdminMenuSectionsPage';
import AdminPromotionsPage from '../../pages/admin/AdminPromotionsPage/AdminPromotionsPage';

function AdminLoginPage() {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);
  const isLoading = useAuthStore((state) => state.isLoading);
  const error = useAuthStore((state) => state.error);
  const clearError = useAuthStore((state) => state.clearError);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearError();

    const ok = await login(email, password);

    if (ok) {
      navigate(routePaths.adminDashboard, { replace: true });
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        padding: 24,
      }}
    >
      <form
        onSubmit={handleSubmit}
        style={{
          width: '100%',
          maxWidth: 420,
          background: '#fff',
          padding: 24,
          borderRadius: 16,
          boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
          display: 'grid',
          gap: 16,
        }}
      >
        <h1 style={{ margin: 0 }}>Вход в админку</h1>

        <label style={{ display: 'grid', gap: 8 }}>
          <span>Email</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="admin@example.com"
            style={{ padding: 12, borderRadius: 10, border: '1px solid #d1d5db' }}
          />
        </label>

        <label style={{ display: 'grid', gap: 8 }}>
          <span>Пароль</span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Введите пароль"
            style={{ padding: 12, borderRadius: 10, border: '1px solid #d1d5db' }}
          />
        </label>

        {error ? <div style={{ color: 'red' }}>{error}</div> : null}

        <button
          type="submit"
          disabled={isLoading}
          style={{
            padding: 12,
            borderRadius: 10,
            background: '#111827',
            color: '#fff',
          }}
        >
          {isLoading ? 'Входим...' : 'Войти'}
        </button>
      </form>
    </div>
  );
}

function ProtectedRoute({ children }: { children: ReactNode }) {
  const user = useAuthStore((state) => state.user);
  const isAuthInitialized = useAuthStore((state) => state.isAuthInitialized);

  if (!isAuthInitialized) {
    return <div style={{ padding: 24 }}>Проверка авторизации...</div>;
  }

  if (!user) {
    return <Navigate to={routePaths.adminLogin} replace />;
  }

  return <>{children}</>;
}

export function AppRouter() {
  return (
    <Routes>
      <Route path={routePaths.publicMenu} element={<MenuPage />} />
      <Route path={routePaths.adminLogin} element={<AdminLoginPage />} />

      <Route
        path={routePaths.adminDashboard}
        element={
          <ProtectedRoute>
            <AdminDashboardPage />
          </ProtectedRoute>
        }
      />

      <Route
        path={routePaths.adminRestaurant}
        element={
          <ProtectedRoute>
            <AdminRestaurantPage />
          </ProtectedRoute>
        }
      />

      <Route
        path={routePaths.adminMenuSections}
        element={
          <ProtectedRoute>
            <AdminMenuSectionsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path={routePaths.adminCategories}
        element={
          <ProtectedRoute>
            <AdminCategoriesPage />
          </ProtectedRoute>
        }
      />

      <Route
        path={routePaths.adminMenuItems}
        element={
          <ProtectedRoute>
            <AdminMenuItemsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path={routePaths.adminPromotions}
        element={
          <ProtectedRoute>
            <AdminPromotionsPage />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to={routePaths.publicMenu} replace />} />
    </Routes>
  );
}