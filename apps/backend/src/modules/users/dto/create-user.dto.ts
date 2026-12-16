import {
  IsEnum,
  IsNotEmpty,
  IsString,
  Length,
} from 'class-validator';
import { UserRole } from '../enums/user-role.enum.js';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  @Length(3, 80)
  login: string;

  @IsString()
  @IsNotEmpty()
  @Length(3, 120)
  displayName: string;

  @IsString()
  @IsNotEmpty()
  @Length(8, 100)
  password: string;

  @IsEnum(UserRole)
  role: UserRole;
}
