import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { DataSource } from 'typeorm';
import type { AuthRequest } from '../auth.types.js';
import { ACCESS_TOKEN_COOKIE } from '../auth.types.js';
import { SessionEntity } from '../../sessions/entities/session.entity.js';

interface JwtPayload {
  sub: string;
  sid: string;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly dataSource: DataSource,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthRequest>();
    const token = request.cookies?.[ACCESS_TOKEN_COOKIE] as string | undefined;

    if (!token) {
      throw new UnauthorizedException('Нужно войти в систему');
    }

    let payload: JwtPayload;

    try {
      payload = await this.jwtService.verifyAsync<JwtPayload>(token);
    } catch {
      throw new UnauthorizedException('Недействительный или истёкший токен');
    }

    if (
      typeof payload.sub !== 'string' ||
      typeof payload.sid !== 'string'
    ) {
      throw new UnauthorizedException('Недействительный токен');
    }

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
}
