import { request } from '@/shared/api/http';
import type { AuthUser, LoginCredentials, LoginResponse } from '../types';

export function loginUser(credentials: LoginCredentials) {
  return request<LoginResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
}

export function getCurrentUser() {
  return request<AuthUser>('/auth/me');
}

export function logoutUser() {
  return request<{ message: string }>('/auth/logout', { method: 'POST' });
}
