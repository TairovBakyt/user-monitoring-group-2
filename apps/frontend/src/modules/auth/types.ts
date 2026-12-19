export interface LoginCredentials {
  login: string;
  password: string;
}

export interface AuthUser {
  id: string;
  login: string;
  displayName: string;
}

export interface AuthSession {
  user: AuthUser;
  expiresAt: string;
}
