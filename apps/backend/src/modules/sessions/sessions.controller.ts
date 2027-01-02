import {
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import type { AuthRequest } from '../auth/auth.types.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { SessionsService } from './sessions.service.js';

@Controller('sessions')
@UseGuards(JwtAuthGuard)
export class SessionsController {
  constructor(private readonly sessionsService: SessionsService) {}

  @Post('heartbeat')
  @HttpCode(HttpStatus.NO_CONTENT)
  heartbeat(@Req() request: AuthRequest): Promise<void> {
    if (!request.sessionId) {
      throw new UnauthorizedException('Нужно войти в систему');
    }

    return this.sessionsService.heartbeat(request.sessionId);
  }
}
