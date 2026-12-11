import { ConflictException, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import * as argon2 from 'argon2';
import { UserEntity } from './entities/user.entity.js';
import { UserRole } from './enums/user-role.enum.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { EventsService } from '../events/events.service.js';

@Injectable()
export class UsersService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly eventsService: EventsService,
  ) {}

  async create(createUserDto: CreateUserDto) {
    const passwordHash = await argon2.hash(createUserDto.password, {
      type: argon2.argon2id,
    });

    return this.dataSource.transaction(async (manager) => {
      const usersRepository = manager.getRepository(UserEntity);

      const existingUser = await usersRepository.findOneBy({
        login: createUserDto.login,
      });

      if (existingUser) {
        throw new ConflictException(
          'Пользователь с таким логином уже существует',
        );
      }

      const user = usersRepository.create({
        login: createUserDto.login,
        displayName: createUserDto.displayName,
        passwordHash,
        role: UserRole.USER,
      });

      const savedUser = await usersRepository.save(user);

      await this.eventsService.recordUserCreated(
        savedUser,
        null,
        manager,
      );

      return {
        id: savedUser.id,
        login: savedUser.login,
        displayName: savedUser.displayName,
        role: savedUser.role,
        createdAt: savedUser.createdAt,
      };
    });
  }
}
