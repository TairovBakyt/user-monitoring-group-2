import { Controller, Get, Query } from '@nestjs/common';
import { UsersQueryDto} from './dto/users-query.dto.js';
import { UsersService } from './users.service.js';

@Controller('users')
export class UsersController {
  constructor(private  readonly usersService : UsersService) {}

  @Get()
  findAll(@Query() query: UsersQueryDto) {
    return this.usersService.findAll(query);
  }
}
