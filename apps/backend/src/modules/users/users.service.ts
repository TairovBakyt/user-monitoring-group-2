import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UsersQueryDto } from './dto/users-query.dto.js';
import { UserEntity } from './entities/user.entity.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
  ) {}

  async findAll(query: UsersQueryDto){
    const { search, role, page = 1, limit = 10 } = query;
    const queryBuilder = this.userRepository.createQueryBuilder('user');
    if (search) {
      queryBuilder.andWhere('user.login ILIKE :search OR user.displayName ILIKE :search',
        {
          search: `%${search}%`
        },
      );
    }

    if (role) {
      queryBuilder.andWhere('user.role = :role', { role });
    }

    queryBuilder.skip((page - 1) * limit);
    queryBuilder.take(limit);

    const [items, total] = await queryBuilder.getManyAndCount();
    return {
      items,
      total,
      page,
      limit,
    };
  }
}
