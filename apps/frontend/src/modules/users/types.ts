import type { Paginated } from '@/shared/api/types';

// online — связь с сервером за последние 90 секунд (считает бэкенд)
export type UserStatus = 'online' | 'offline';

// Значение фильтра на странице: «Все статусы» + два реальных статуса
export type StatusFilter = 'all' | UserStatus;

// Пользователь в списке — ровно поля из контракта GET /api/users
export interface MonitoredUser {
  id: string;
  login: string;
  displayName: string;
  status: UserStatus;
  lastSeenAt: string | null; // ISO-дата; null — ни разу не входил
}

export interface UsersQuery {
  page: number;
  limit: number;
  search?: string;
  status?: UserStatus;
}

export interface UsersResponse extends Paginated<MonitoredUser> {
  serverTime: string;
}
