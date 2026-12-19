import type { Request } from 'express';
import type { UserEntity } from '../users/entities/user.entity.js';

export interface AuthRequest extends Request {
  user?: UserEntity;
  sessionId?: string;
  sessionExpiresAt?: Date;
}

export const ACCESS_TOKEN_COOKIE = 'access_token';
