import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
  ValidationPipe,
} from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import type { NextFunction, Request, Response } from 'express';
import { AppModule } from './app.module.js';

const LOGIN_LIMIT = 10;
const LOGIN_WINDOW_MS = 60_000;
const loginAttempts = new Map<string, number[]>();

function sendError(response: Response, status: number, message: string) {
  const code =
    status === 500 ? 'INTERNAL_ERROR' : (HttpStatus[status] ?? 'ERROR');

  response.status(status).json({ statusCode: status, code, message });
}

// Не больше 10 попыток входа в минуту с одного IP
function limitLogin(request: Request, response: Response, next: NextFunction) {
  if (request.method !== 'POST') return next();

  const ip = request.ip ?? 'unknown';
  const now = Date.now();
  const recent = (loginAttempts.get(ip) ?? []).filter(
    (time) => now - time < LOGIN_WINDOW_MS,
  );

  if (recent.length >= LOGIN_LIMIT) {
    loginAttempts.set(ip, recent);
    return sendError(
      response,
      429,
      'Слишком много попыток входа. Повторите через минуту',
    );
  }

  loginAttempts.set(ip, [...recent, now]);
  next();
}


function checkOrigin(allowed: (string | undefined)[]) {
  return (request: Request, response: Response, next: NextFunction) => {
    const origin = request.headers.origin;
    const safe = ['GET', 'HEAD', 'OPTIONS'].includes(request.method);

    if (!safe && origin && !allowed.includes(origin)) {
      return sendError(response, 403, 'Запрос с этого адреса запрещён');
    }

    next();
  };
}


@Catch()
class ApiExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ApiExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();

    if (!(exception instanceof HttpException)) {
      this.logger.error(
        exception instanceof Error ? exception.stack : String(exception),
      );
      return sendError(response, 500, 'Внутренняя ошибка сервера');
    }

    const body = exception.getResponse();
    const message =
      typeof body === 'string'
        ? body
        : (body as { message?: string | string[] }).message;

    sendError(
      response,
      exception.getStatus(),
      Array.isArray(message)
        ? message.join(', ')
        : (message ?? exception.message),
    );
  }
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const port = process.env.PORT ?? 3000;

  app.setGlobalPrefix('api');
  app.enableCors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
  });

  app.use(checkOrigin([process.env.FRONTEND_URL, `http://localhost:${port}`]));
  app.use('/api/auth/login', limitLogin);
  app.use(cookieParser());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.useGlobalFilters(new ApiExceptionFilter());

  const config = new DocumentBuilder()
    .setTitle('Мониторинг пользователей')
    .setVersion('1.0')
    .addCookieAuth('access_token')
    .build();
  SwaggerModule.setup('api/docs', app, () =>
    SwaggerModule.createDocument(app, config),
  );

  await app.listen(port);
}

await bootstrap();
