import type { Paginated } from '@/shared/api/types';

export type UserStatus = 'online' | 'offline';

export type StatusFilter = 'all' | UserStatus;

export interface MonitoredUser {
  id: string;
  login: string;
  displayName: string;
  status: UserStatus;
  lastSeenAt: string | null; 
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
