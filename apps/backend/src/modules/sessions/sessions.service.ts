import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import { EventsService } from '../events/events.service.js';
import { SessionEntity } from './entities/session.entity.js';

@Injectable()
export class SessionsService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(SessionsService.name);
  private expirationTimer?: NodeJS.Timeout;

  constructor(
    private readonly dataSource: DataSource,
    private readonly eventsService: EventsService,
  ) {}

  async heartbeat(sessionId: string): Promise<void> {
    const now = new Date();

    const result = await this.dataSource
      .getRepository(SessionEntity)
      .createQueryBuilder()
      .update(SessionEntity)
      .set({ lastHeartbeatAt: now })
      .where('id = :sessionId', { sessionId })
      .andWhere('revoked_at IS NULL')
      .andWhere('expires_at > :now', { now })
      .execute();

    if (!result.affected) {
      throw new UnauthorizedException('Сессия недействительна');
    }
  }

  onModuleInit(): void {
    void this.expireSessions().catch((error: unknown) => {
      this.logger.error('Не удалось обработать истёкшие сессии', error);
    });

    this.expirationTimer = setInterval(() => {
      void this.expireSessions().catch((error: unknown) => {
        this.logger.error('Не удалось обработать истёкшие сессии', error);
      });
    }, 30_000);

    this.expirationTimer.unref();
  }

  onModuleDestroy(): void {
    if (this.expirationTimer) {
      clearInterval(this.expirationTimer);
    }
  }

  private async expireSessions(): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      const sessionsRepository = manager.getRepository(SessionEntity);
      const now = new Date();

      const expiredSessions = await sessionsRepository
        .createQueryBuilder('session')
        .innerJoinAndSelect('session.user', 'user')
        .where('session.expiresAt <= :now', { now })
        .andWhere('session.revokedAt IS NULL')
        .setLock('pessimistic_write')
        .getMany();

      for (const session of expiredSessions) {
        session.revokedAt = now;
        await sessionsRepository.save(session);

        await this.eventsService.recordSessionExpired(
          session.user,
          session,
          manager,
        );
      }
    });
  }
}
