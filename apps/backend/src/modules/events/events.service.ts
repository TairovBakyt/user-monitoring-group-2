import { Injectable } from '@nestjs/common';
import { EntityManager } from 'typeorm';
import { AuthEventEntity } from './entities/auth-event.entity.js';
import { AuthEventType } from './enums/event-type.enum.js';
import { UserEntity } from '../users/entities/user.entity.js';

@Injectable()
export class EventsService {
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
}
