import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as argon2 from 'argon2';
import { Repository } from 'typeorm';
import { UserEntity } from '../users/entities/user.entity.js';
import { LoginDto } from './dto/login.dto.js';
import type { JWTPayload } from './auth.types.js';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly usersRepository: Repository<UserEntity>,
    private readonly jwtService: JwtService,
  ) {}

  async login(dto: LoginDto) {
    const user = await this.usersRepository.findOne({
      where: { login: dto.login.trim().toLowerCase() },
      select: {
        id: true,
        login: true,
        displayName: true,
        role: true,
        passwordHash: true,
      },
    });

    const isPasswordValid =
      user !== null && (await argon2.verify(user.passwordHash, dto.password));

    if (!user || !isPasswordValid) {
      // TODO: записать LOGIN_FAILED в журнал событий.
      throw new UnauthorizedException('Неверный логин или пароль');
    }

    const payload: JWTPayload = { sub: user.id, role: user.role };
    const token = await this.jwtService.signAsync(payload);

    // TODO: создать сессию и записать LOGIN_SUCCESS.
    return {
      token,
      user: {
        id: user.id,
        login: user.login,
        displayName: user.displayName,
        role: user.role,
      },
    };
  }

  async getMe(userId: string) {
    const user = await this.usersRepository.findOneBy({ id: userId });
    if (!user) {
      throw new UnauthorizedException('Пользователь не найден');
    }

    return {
      id: user.id,
      login: user.login,
      displayName: user.displayName,
      role: user.role,
    };
  }
}
