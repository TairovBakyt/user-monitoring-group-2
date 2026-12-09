import type { Request } from 'express';
import type { UserRole } from '../users/enums/user-role.enum.js';

export interface JWTPayload {
  sub: string;
  role: UserRole;
}

export interface AuthRequest extends Request {
  user?: JWTPayload;
}

export const ACCESS_TOKEN_COOKIE = 'access_token';
