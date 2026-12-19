import type { Paginated } from '@/shared/api/types';

// Типы событий — как их отдаёт бэкенд (GET /api/auth-logs)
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
  occurredAt: string; // ISO-дата
  eventType: AuthEventType;
  user: AuthLogUser | null; // null — например, неудачный вход с несуществующим логином
  attemptedLogin: string | null; // какой логин вводили при неудачном входе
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
