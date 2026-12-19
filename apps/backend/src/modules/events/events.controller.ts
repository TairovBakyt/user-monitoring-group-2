import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { EventsQueryDto } from './dto/events-query.dto.js';
import { EventsService } from './events.service.js';

// ТЗ: журнал видят все авторизованные пользователи, ролей нет
@Controller('auth-logs')
@UseGuards(JwtAuthGuard)
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Get()
  findAll(@Query() query: EventsQueryDto) {
    return this.eventsService.findAll(query);
  }
}
