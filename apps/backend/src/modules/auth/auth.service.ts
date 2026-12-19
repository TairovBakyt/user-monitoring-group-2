import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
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
    private readonly jwtService: JwtService,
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

    const ttlSeconds = Number(
      this.configService.get('JWT_TTL_SECONDS') ?? 3600,
    );

    if (!Number.isSafeInteger(ttlSeconds) || ttlSeconds <= 0) {
      throw new Error('JWT_TTL_SECONDS должен быть положительным целым числом');
    }

    const expiresAt = new Date(Date.now() + ttlSeconds * 1000);

    const session = await this.dataSource.transaction(async (manager) => {
      const sessions = manager.getRepository(SessionEntity);
      const newSession = sessions.create({
        user,
        expiresAt,
        lastHeartbeatAt: new Date(),
        revokedAt: null,
      });

      const savedSession = await sessions.save(newSession);

      await this.eventsService.recordLoginSuccess(user, savedSession, manager);

      return savedSession;
    });

    const token = await this.jwtService.signAsync(
      {
        sub: user.id,
        sid: session.id,
      },
      {
        expiresIn: ttlSeconds,
      },
    );

    return {
      token,
      expiresAt,
      user: {
        id: user.id,
        login: user.login,
        displayName: user.displayName,
        role: user.role,
      },
    };
  }

  // Выход без guard: даже если сессия уже завершена, корректный JWT → 204 (ТЗ)
  async logoutByToken(token: string | undefined): Promise<void> {
    if (!token) {
      throw new UnauthorizedException('Нужно войти в систему');
    }

    let payload: { sub: string; sid: string };
    try {
      payload = await this.jwtService.verifyAsync(token);
    } catch {
      throw new UnauthorizedException('Недействительный или истёкший токен');
    }

    await this.logout(payload.sub, payload.sid);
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
}
