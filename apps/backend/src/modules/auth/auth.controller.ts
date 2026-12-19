import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { CookieOptions, Response } from 'express';
import { AuthService } from './auth.service.js';
import { ACCESS_TOKEN_COOKIE, type AuthRequest } from './auth.types.js';
import { LoginDto } from './dto/login.dto.js';
import { JwtAuthGuard } from './guards/jwt-auth.guard.js';

// Одни и те же настройки для установки и удаления cookie (иначе браузер её не удалит)
const COOKIE_OPTIONS: CookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict', // ТЗ: SameSite=Strict
  path: '/',
};

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() loginDto: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const { token, expiresAt, user } = await this.authService.login(loginDto);

    response.cookie(ACCESS_TOKEN_COOKIE, token, {
      ...COOKIE_OPTIONS,
      expires: expiresAt,
    });

    return { user, expiresAt };
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(
    @Req() request: AuthRequest,
    @Res({ passthrough: true }) response: Response,
  ) {
    await this.authService.logoutByToken(
      request.cookies?.[ACCESS_TOKEN_COOKIE] as string | undefined,
    );

    response.clearCookie(ACCESS_TOKEN_COOKIE, COOKIE_OPTIONS);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  getMe(@Req() request: AuthRequest) {
    // Guard уже загрузил пользователя и сессию — повторно в БД не ходим
    const user = request.user!;

    return {
      user: { id: user.id, login: user.login, displayName: user.displayName },
      expiresAt: request.sessionExpiresAt,
    };
  }
}
