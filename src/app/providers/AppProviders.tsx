import { BrowserRouter } from 'react-router-dom';
import { useEffect } from 'react';
import { AppRouter } from '../router/AppRouter';
import { authApi } from '../../api/authApi';
import { useAuthStore } from '../../features/auth/store/authStore';
import { NotificationsViewport } from '../../features/notifications/ui/NotificationsViewport';

export function AppProviders() {
  const initAuth = useAuthStore((state) => state.initAuth);
  const setUser = useAuthStore((state) => state.setUser);

  useEffect(() => {
    void initAuth();

    const subscription = authApi.onAuthStateChange((user) => {
      setUser(user);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [initAuth, setUser]);

  return (
    <BrowserRouter>
      <AppRouter />
      <NotificationsViewport />
    </BrowserRouter>
  );
}