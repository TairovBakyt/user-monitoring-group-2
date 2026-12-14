import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { DataSource } from 'typeorm';
import type { AuthRequest } from '../auth.types.js';
import { SessionEntity } from '../../sessions/entities/session.entity.js';

interface JwtPayload {
  sub: string;
  sid: string;
  exp: number;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly configService: ConfigService,
    private readonly dataSource: DataSource,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthRequest>();
    const [scheme, token] = request.headers.authorization?.split(' ') ?? [];

    if (scheme !== 'Bearer' || !token) {
      throw new UnauthorizedException('Нужно войти в систему');
    }

    const payload = this.verifyToken(token);
    const session = await this.dataSource
      .getRepository(SessionEntity)
      .findOne({
        where: { id: payload.sid },
        relations: { user: true },
      });

    if (
      !session ||
      session.user.id !== payload.sub ||
      session.revokedAt !== null ||
      session.expiresAt <= new Date()
    ) {
      throw new UnauthorizedException('Сессия недействительна');
    }

    request.user = session.user;
    request.sessionId = session.id;
    return true;
  }

  private verifyToken(token: string): JwtPayload {
    const parts = token.split('.');
    if (parts.length !== 3) {
      throw new UnauthorizedException('Недействительный токен');
    }

    const [encodedHeader, encodedPayload, encodedSignature] = parts;
    let header: { alg?: string } | null;
    let payload: JwtPayload | null;
    let receivedSignature: Buffer;

    try {
      header = JSON.parse(Buffer.from(encodedHeader, 'base64url').toString());
      payload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString());
      receivedSignature = Buffer.from(encodedSignature, 'base64url');
    } catch {
      throw new UnauthorizedException('Недействительный токен');
    }

    if (!header || !payload) {
      throw new UnauthorizedException('Недействительный токен');
    }

    const secret = this.configService.getOrThrow<string>('JWT_SECRET');
    const expectedSignature = createHmac('sha256', secret)
      .update(`${encodedHeader}.${encodedPayload}`)
      .digest();

    if (
      header.alg !== 'HS256' ||
      receivedSignature.length !== expectedSignature.length ||
      !timingSafeEqual(receivedSignature, expectedSignature) ||
      typeof payload.sub !== 'string' ||
      typeof payload.sid !== 'string' ||
      typeof payload.exp !== 'number' ||
      payload.exp * 1000 <= Date.now()
    ) {
      throw new UnauthorizedException('Недействительный или истёкший токен');
    }

    return payload;
  }
}
