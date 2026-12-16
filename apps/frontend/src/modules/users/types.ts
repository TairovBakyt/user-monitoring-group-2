import type {Paginated} from '@/shared/api/types'

export type UserStatus='online'|'offline';
export type StatusFilter = 'all'|'UserStatus';

export interface MonitoredUser {
  id: string;
  login: string;
  displayname: string;
  status: UserStatus;
  lastSeenAt: string | null;
}

export interface UsersQuery {
  search?: string;
  status?: UserStatus;
  page: number;
  limit: number;
}

export interface UserResponse extends Paginated<MonitoredUser>{
  servertime:string;
}
