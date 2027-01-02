import { ConflictException, Injectable } from '@nestjs/common';
import { Brackets, DataSource, QueryFailedError } from 'typeorm';
import * as argon2 from 'argon2';
import { EventsService } from '../events/events.service.js';
import { SessionEntity } from '../sessions/entities/session.entity.js';
import { UserEntity } from './entities/user.entity.js';
import { UserRole } from './enums/user-role.enum.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import type { UserStatus, UsersQueryDto } from './dto/users-query.dto.js';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;
const ONLINE_WINDOW_MS = 90_000;

interface UserRow {
  id: string;
  login: string;
  displayName: string;
  lastSeenAt: Date | null;
  activeLastSeenAt: Date | null;
}

@Injectable()
export class UsersService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly eventsService: EventsService,
  ) {}

  async findAll(query: UsersQueryDto) {
    const page = query.page ?? DEFAULT_PAGE;
    const limit = query.limit ?? DEFAULT_LIMIT;
    const serverTime = new Date();
    const onlineSince = new Date(serverTime.getTime() - ONLINE_WINDOW_MS);

    const qb = this.dataSource
      .getRepository(UserEntity)
      .createQueryBuilder('user')
      .leftJoin(
        (sub) =>
          sub
            .from(SessionEntity, 'session')
            .select('session.user_id', 'user_id')
            .addSelect('MAX(session.last_heartbeat_at)', 'last_seen_at')
            .addSelect(
              `MAX(session.last_heartbeat_at) FILTER (
                WHERE session.revoked_at IS NULL
                  AND session.expires_at > :serverTime
              )`,
              'active_seen_at',
            )
            .groupBy('session.user_id'),
        'seen',
        'seen.user_id = user.id',
      )
      .setParameters({ onlineSince, serverTime });

    const search = query.search?.trim();

    if (search) {
      qb.andWhere(
        new Brackets((where) =>
          where
            .where('user.login ILIKE :search')
            .orWhere('user.displayName ILIKE :search'),
        ),
        { search: `%${search}%` },
      );
    }

    if (query.status === 'online') {
      qb.andWhere('seen.active_seen_at >= :onlineSince');
    } else if (query.status === 'offline') {
      qb.andWhere(
        '(seen.active_seen_at IS NULL OR seen.active_seen_at < :onlineSince)',
      );
    }

    const total = await qb.getCount();

    const rows = await qb
      .select('user.id', 'id')
      .addSelect('user.login', 'login')
      .addSelect('user.displayName', 'displayName')
      .addSelect('seen.last_seen_at', 'lastSeenAt')
      .addSelect('seen.active_seen_at', 'activeLastSeenAt')
      .orderBy('user.login', 'ASC')
      .offset((page - 1) * limit)
      .limit(limit)
      .getRawMany<UserRow>();

    return {
      items: rows.map((row) => this.toListItem(row, onlineSince)),
      page,
      limit,
      total,
      serverTime: serverTime.toISOString(),
    };
  }

  private toListItem(row: UserRow, onlineSince: Date) {
    const lastSeenAt = row.lastSeenAt ? new Date(row.lastSeenAt) : null;

    const activeLastSeenAt = row.activeLastSeenAt
      ? new Date(row.activeLastSeenAt)
      : null;

    const status: UserStatus =
      activeLastSeenAt && activeLastSeenAt >= onlineSince
        ? 'online'
        : 'offline';

    return {
      id: row.id,
      login: row.login,
      displayName: row.displayName,
      status,
      lastSeenAt: lastSeenAt?.toISOString() ?? null,
    };
  }

  async create(createUserDto: CreateUserDto, actor: UserEntity) {
    const { login } = createUserDto;

    const passwordHash = await argon2.hash(createUserDto.password, {
      type: argon2.argon2id,
    });

    const saveUser = this.dataSource.transaction(async (manager) => {
      const usersRepository = manager.getRepository(UserEntity);

      const existingUser = await usersRepository.findOneBy({
        login,
      });

      if (existingUser) {
        throw new ConflictException(
          'Пользователь с таким логином уже существует',
        );
      }

      const user = usersRepository.create({
        login,
        displayName: createUserDto.displayName,
        passwordHash,
        role: UserRole.USER,
      });

      const savedUser = await usersRepository.save(user);

      await this.eventsService.recordUserCreated(savedUser, actor, manager);

      return {
        id: savedUser.id,
        login: savedUser.login,
        displayName: savedUser.displayName,
        role: savedUser.role,
        createdAt: savedUser.createdAt,
      };
    });

    try {
      return await saveUser;
    } catch (error) {
      // 23505 — нарушение уникальности: логин заняли параллельным запросом
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string }).code === '23505'
      ) {
        throw new ConflictException(
          'Пользователь с таким логином уже существует',
        );
      }
      throw error;
    }
  }
}
