import { useEffect, useState } from 'react';
import { Navigate, Outlet, useNavigate } from 'react-router-dom';
import { getCurrentUser, logoutUser } from '@/modules/auth/api/authApi';
import type { AuthUser } from '@/modules/auth/types';
import { ApiError } from '@/shared/api/http';
import { AppHeader } from '@/shared/layout/AppHeader';

export function ProtectedRoute() {
  const navigate = useNavigate();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    getCurrentUser()
      .then((currentUser) => {
        if (active) setUser(currentUser);
      })
      .catch((caught: unknown) => {
        if (!active) return;
        if (!(caught instanceof ApiError && caught.status === 401)) {
          setError(
            'Не удалось проверить вход. Проверьте соединение с сервером.',
          );
        }
      })
      .finally(() => {
        if (active) setChecking(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleLogout() {
    setError('');
    try {
      await logoutUser();
      navigate('/login', { replace: true });
    } catch {
      setError('Не удалось выйти. Попробуйте ещё раз.');
    }
  }

  if (checking) return <p className="p-6">Проверяем вход...</p>;

  if (error && !user) {
    return (
      <div className="p-6">
        <p role="alert">{error}</p>
        <button onClick={() => window.location.reload()}>Повторить</button>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  return (
    <>
      <AppHeader user={user} onLogout={handleLogout} />

      {error && (
        <p role="alert" className="p-4 text-red-600">
          {error}
        </p>
      )}

      <main className="p-6">
        <Outlet context={user} />
      </main>
    </>
  );
}
