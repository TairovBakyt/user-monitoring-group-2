import type { Paginated } from '@/shared/api/types';

export type AuthEventType =
  | 'LOGIN_SUCCESS'
  | 'LOGIN_FAILED'
  | 'LOGOUT'
  | 'SESSION_EXPIRED'
  | 'USER_CREATED';

export interface AuthLogUser {
  id: string;
  login: string;
  displayName: string;
}

export interface AuthLogEvent {
  id: string;
  occurredAt: string;
  eventType: AuthEventType;
  user: AuthLogUser | null;
  attemptedLogin: string | null; 
  sessionId: string | null;
}

export interface AuthLogsQuery {
  page: number;
  limit: number;
  userId?: string;
  eventType?: AuthEventType;
  from?: string;
  to?: string;
}

export type AuthLogsResponse = Paginated<AuthLogEvent>;
