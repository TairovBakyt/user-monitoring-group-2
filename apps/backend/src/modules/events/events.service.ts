import { Injectable } from '@nestjs/common';
import { EntityManager } from 'typeorm';
import { SessionEntity } from '../sessions/entities/session.entity.js';
import { UserEntity } from '../users/entities/user.entity.js';
import { AuthEventEntity } from './entities/auth-event.entity.js';
import { AuthEventType } from './enums/event-type.enum.js';

@Injectable()
export class EventsService {
  async recordLoginSuccess(
    user: UserEntity,
    session: SessionEntity,
    manager: EntityManager,
  ): Promise<void> {
    await this.saveEvent(
      {
        eventType: AuthEventType.LOGIN_SUCCESS,
        actorUser: user,
        targetUser: user,
        session,
        attemptedLogin: null,
      },
      manager,
    );
  }

  async recordLoginFailed(
    attemptedLogin: string,
    manager: EntityManager,
  ): Promise<void> {
    await this.saveEvent(
      {
        eventType: AuthEventType.LOGIN_FAILED,
        actorUser: null,
        targetUser: null,
        session: null,
        attemptedLogin,
      },
      manager,
    );
  }

  async recordLogout(
    user: UserEntity,
    session: SessionEntity,
    manager: EntityManager,
  ): Promise<void> {
    await this.saveEvent(
      {
        eventType: AuthEventType.LOGOUT,
        actorUser: user,
        targetUser: user,
        session,
        attemptedLogin: null,
      },
      manager,
    );
  }

  async recordSessionExpired(
    user: UserEntity,
    session: SessionEntity,
    manager: EntityManager,
  ): Promise<void> {
    await this.saveEvent(
      {
        eventType: AuthEventType.SESSION_EXPIRED,
        actorUser: user,
        targetUser: user,
        session,
        attemptedLogin: null,
      },
      manager,
    );
  }

  async recordUserCreated(
    user: UserEntity,
    actor: UserEntity | null,
    manager: EntityManager,
  ): Promise<AuthEventEntity> {
    const eventsRepository = manager.getRepository(AuthEventEntity);

    const event = eventsRepository.create({
      eventType: AuthEventType.USER_CREATED,
      targetUser: user,
      actorUser: actor,
      session: null,
      attemptedLogin: null,
    });

    return eventsRepository.save(event);
  }

  private async saveEvent(
    event: Partial<AuthEventEntity>,
    manager: EntityManager,
  ): Promise<void> {
    const repository = manager.getRepository(AuthEventEntity);
    await repository.save(repository.create(event));
  }
}
