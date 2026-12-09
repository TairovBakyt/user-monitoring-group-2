import { useNavigate } from 'react-router-dom';
import { loginUser } from '@/modules/auth/api/authApi';
import { LoginForm } from '@/modules/auth/components/LoginForm';
import type { LoginCredentials } from '@/modules/auth/types';

export function LoginPage() {
  const navigate = useNavigate();

  async function handleLogin(credentials: LoginCredentials) {
    await loginUser(credentials);
    navigate('/users', { replace: true });
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f1f5f9] p-4">
      <LoginForm onSubmit={handleLogin} />
    </main>
  );
}
