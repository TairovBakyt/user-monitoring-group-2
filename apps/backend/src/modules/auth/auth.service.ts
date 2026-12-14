import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac } from 'node:crypto';
import { DataSource } from 'typeorm';
import * as argon2 from 'argon2';
import { EventsService } from '../events/events.service.js';
import { SessionEntity } from '../sessions/entities/session.entity.js';
import { UserEntity } from '../users/entities/user.entity.js';
import { LoginDto } from './dto/login.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly configService: ConfigService,
    private readonly eventsService: EventsService,
  ) {}

  async login(loginDto: LoginDto) {
    const login = loginDto.login.trim().toLowerCase();

    const user = await this.dataSource
      .getRepository(UserEntity)
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.login = :login', { login })
      .getOne();

    if (!user || !(await argon2.verify(user.passwordHash, loginDto.password))) {
      await this.dataSource.transaction((manager) =>
        this.eventsService.recordLoginFailed(login, manager),
      );

      throw new UnauthorizedException('Неверный логин или пароль');
    }

    const secret = this.configService.getOrThrow<string>('JWT_SECRET');
    const ttlSeconds = Number(
      this.configService.get('JWT_TTL_SECONDS') ?? 3600,
    );

    if (!Number.isSafeInteger(ttlSeconds) || ttlSeconds <= 0) {
      throw new Error('JWT_TTL_SECONDS должен быть положительным целым числом');
    }

    const issuedAt = Math.floor(Date.now() / 1000);
    const expiresAt = new Date((issuedAt + ttlSeconds) * 1000);

    const session = await this.dataSource.transaction(async (manager) => {
      const sessions = manager.getRepository(SessionEntity);
      const newSession = sessions.create({
        user,
        expiresAt,
        lastHeartbeatAt: new Date(),
        revokedAt: null,
      });

      const savedSession = await sessions.save(newSession);

      await this.eventsService.recordLoginSuccess(
        user,
        savedSession,
        manager,
      );

      return savedSession;
    });

    const accessToken = this.createToken(
      {
        sub: user.id,
        sid: session.id,
        iat: issuedAt,
        exp: Math.floor(expiresAt.getTime() / 1000),
      },
      secret,
    );

    return {
      accessToken,
      expiresAt,
      user: {
        id: user.id,
        login: user.login,
        displayName: user.displayName,
        role: user.role,
      },
    };
  }

  async logout(userId: string, sessionId: string): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      const sessions = manager.getRepository(SessionEntity);

      const session = await sessions
        .createQueryBuilder('session')
        .innerJoinAndSelect('session.user', 'user')
        .where('session.id = :sessionId', { sessionId })
        .andWhere('user.id = :userId', { userId })
        .setLock('pessimistic_write')
        .getOne();

      if (!session || session.revokedAt) {
        return;
      }

      const now = new Date();
      session.revokedAt = now;
      await sessions.save(session);

      if (session.expiresAt <= now) {
        await this.eventsService.recordSessionExpired(
          session.user,
          session,
          manager,
        );
        return;
      }

      await this.eventsService.recordLogout(session.user, session, manager);
    });
  }

  private createToken(
    payload: { sub: string; sid: string; iat: number; exp: number },
    secret: string,
  ): string {
    const header = Buffer.from(
      JSON.stringify({ alg: 'HS256', typ: 'JWT' }),
    ).toString('base64url');

    const body = Buffer.from(JSON.stringify(payload)).toString('base64url');

    const signature = createHmac('sha256', secret)
      .update(`${header}.${body}`)
      .digest('base64url');

    return `${header}.${body}.${signature}`;
  }
}
