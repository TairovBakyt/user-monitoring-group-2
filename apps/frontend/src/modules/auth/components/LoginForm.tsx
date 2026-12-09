import { useState, type FormEvent } from 'react';
import type { LoginCredentials } from '../types';

interface LoginFormProps {
  onSubmit: (credentials: LoginCredentials) => Promise<void>;
}

export function LoginForm({ onSubmit }: LoginFormProps) {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');

    if (!login.trim() || !password) {
      setError('Заполните логин и пароль');
      return;
    }

    try {
      setIsLoading(true);
      await onSubmit({ login: login.trim(), password });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Не удалось войти');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="w-full max-w-[440px] rounded-2xl bg-white p-8 shadow-lg sm:p-10">
      <h1 className="text-[28px] font-bold text-[#0b1528]">Вход в систему</h1>
      <p className="mt-1.5 text-[15px] text-[#475569]">
        Введите логин и пароль
      </p>

      <form onSubmit={handleSubmit} className="mt-7 space-y-5">
        <div>
          <label htmlFor="login" className="mb-2 block font-semibold">
            Логин
          </label>
          <input
            id="login"
            value={login}
            onChange={(event) => setLogin(event.target.value)}
            autoComplete="username"
            disabled={isLoading}
            className="h-11 w-full rounded-lg border border-slate-300 px-3.5"
          />
        </div>

        <div>
          <label htmlFor="password" className="mb-2 block font-semibold">
            Пароль
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            disabled={isLoading}
            className="h-11 w-full rounded-lg border border-slate-300 px-3.5"
          />
        </div>

        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="h-11 w-full rounded-lg bg-[#005ce6] font-semibold text-white disabled:opacity-60"
        >
          {isLoading ? 'Вход...' : 'Войти'}
        </button>
      </form>
    </div>
  );
}
