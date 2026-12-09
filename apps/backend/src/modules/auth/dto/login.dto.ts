import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class LoginDto {
  @IsString()
  @IsNotEmpty({ message: 'Введите логин' })
  @MaxLength(80)
  login!: string;

  @IsString()
  @IsNotEmpty({ message: 'Введите пароль' })
  @MaxLength(128)
  password!: string;
}
