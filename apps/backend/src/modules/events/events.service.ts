import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { SessionEntity } from '../sessions/entities/session.entity.js';
import { UserEntity } from '../users/entities/user.entity.js';
import { AuthEventEntity } from './entities/auth-event.entity.js';
import { EventsQueryDto } from './dto/events-query.dto.js';
import { AuthEventType } from './enums/event-type.enum.js';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20; // ТЗ: по умолчанию 20, максимум 100

@Injectable()
export class EventsService {
  constructor(
    @InjectRepository(AuthEventEntity)
    private readonly eventsRepository: Repository<AuthEventEntity>,
  ) {}

  async findAll(query: EventsQueryDto) {
    const page = query.page ?? DEFAULT_PAGE;
    const limit = query.limit ?? DEFAULT_LIMIT;
    const from = query.from ? new Date(query.from) : undefined;
    const to = query.to ? new Date(query.to) : undefined;

    if (from && to && from >= to) {
      throw new BadRequestException(
        'Дата начала периода должна быть раньше даты окончания',
      );
    }

    const queryBuilder = this.eventsRepository
      .createQueryBuilder('event')
      .leftJoinAndSelect('event.actorUser', 'actorUser')
      .leftJoinAndSelect('event.targetUser', 'targetUser')
      .leftJoinAndSelect('event.session', 'session');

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
      queryBuilder.andWhere('event.occurredAt >= :from', { from }); // включительно
    }

    if (to) {
      queryBuilder.andWhere('event.occurredAt < :to', { to }); // ТЗ: to исключительно
    }

    const [events, total] = await queryBuilder
      .orderBy('event.occurredAt', 'DESC') // ТЗ: новые сверху
      .addOrderBy('event.id', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return {
      items: events.map((event) => this.toLogItem(event)),
      page,
      limit,
      total,
    };
  }

  // Наружу — только нужные поля, без роли и дат создания пользователей
  private toLogItem(event: AuthEventEntity) {
    const user = event.targetUser ?? event.actorUser;

    return {
      id: event.id,
      occurredAt: event.occurredAt,
      eventType: event.eventType,
      user: user
        ? { id: user.id, login: user.login, displayName: user.displayName }
        : null,
      attemptedLogin: event.attemptedLogin,
      sessionId: event.session?.id ?? null,
    };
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
