import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { SessionEntity } from '../sessions/entities/session.entity.js';
import { UserEntity } from '../users/entities/user.entity.js';
import { AuthEventEntity } from './entities/auth-event.entity.js';
import { EventsQueryDto } from './dto/events-query.dto.js';
import { AuthEventType } from './enums/event-type.enum.js';

@Injectable()
export class EventsService {
  constructor(
    @InjectRepository(AuthEventEntity)
    private readonly eventsRepository: Repository<AuthEventEntity>,
  ) {}

  async findAll(query: EventsQueryDto): Promise<AuthEventEntity[]> {
    const from = query.from ? new Date(query.from) : undefined;
    const to = query.to ? new Date(query.to) : undefined;

    if (from && to && from > to) {
      throw new BadRequestException(
        'Дата начала периода не может быть позже даты окончания',
      );
    }

    const queryBuilder = this.eventsRepository
      .createQueryBuilder('event')
      .leftJoinAndSelect('event.actorUser', 'actorUser')
      .leftJoinAndSelect('event.targetUser', 'targetUser');

    if (query.userId) {
      queryBuilder.andWhere(
        '(actorUser.id = :userId OR targetUser.id = :userId)',
        { userId: query.userId },
      );
    }

    if (query.eventType) {
      queryBuilder.andWhere('event.eventType = :eventType', {
        eventType: query.eventType,
      });
    }

    if (from) {
      queryBuilder.andWhere('event.occurredAt >= :from', { from });
    }

    if (to) {
      queryBuilder.andWhere('event.occurredAt <= :to', { to });
    }

    return queryBuilder.getMany();
  }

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
