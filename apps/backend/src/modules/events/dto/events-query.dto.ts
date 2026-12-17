import { IsDateString, IsEnum, IsOptional, IsUUID } from 'class-validator';
import { AuthEventType } from '../enums/event-type.enum.js';

export class EventsQueryDto {
  @IsOptional()
  @IsUUID()
  userId?: string;

  @IsOptional()
  @IsEnum(AuthEventType)
  eventType?: AuthEventType;

  @IsOptional()
  @IsDateString()
  from?: string;

  @IsOptional()
  @IsDateString()
  to?: string;
}
