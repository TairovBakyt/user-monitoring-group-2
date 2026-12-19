import { request } from '@/shared/api/http';
import type { AuthSession, AuthUser, LoginCredentials } from '../types';

export function loginUser(credentials: LoginCredentials) {
  return request<AuthSession>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
}

export async function getCurrentUser(): Promise<AuthUser> {
  const { user } = await request<AuthSession>('/auth/me');
  return user;
}

// 204 No Content — тела ответа нет
export function logoutUser() {
  return request<null>('/auth/logout', { method: 'POST' });
}
