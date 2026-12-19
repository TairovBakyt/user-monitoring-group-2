export interface LoginCredentials {
  login: string;
  password: string;
}

// ТЗ: пользователь в ответах авторизации — id, login, displayName
export interface AuthUser {
  id: string;
  login: string;
  displayName: string;
}

// Ответ POST /auth/login и GET /auth/me: пользователь + когда истекает сессия
export interface AuthSession {
  user: AuthUser;
  expiresAt: string;
}
