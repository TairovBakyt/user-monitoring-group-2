import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  ACCESS_TOKEN_COOKIE,
  type AuthRequest,
  type JWTPayload,
} from '../auth.types.js';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthRequest>();
    const token = request.cookies?.[ACCESS_TOKEN_COOKIE] as string | undefined;

    if (!token) {
      throw new UnauthorizedException('Нужно войти в систему');
    }

    try {
      request.user = await this.jwtService.verifyAsync<JWTPayload>(token);
      return true;
    } catch {
      throw new UnauthorizedException('Нужно войти в систему');
    }
  }
}
