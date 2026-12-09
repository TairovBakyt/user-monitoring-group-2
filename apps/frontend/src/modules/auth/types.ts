export interface LoginCredentials {
  login: string;
  password: string;
}

export interface AuthUser {
  id: string;
  login: string;
  displayName: string;
  role: 'ADMIN' | 'USER';
}

export interface LoginResponse {
  user: AuthUser;
}
