/**
 * DTO utilisé pour la connexion d'un utilisateur.
 * Il définit les champs nécessaires pour le login via e-mail et mot de passe.
 */

import { IsEmail, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ example: 'alice@example.com', description: 'User email address.' })
  @IsEmail()
  email: string;

  @ApiProperty({
    example: 'Str0ngP@ss!',
    description: 'User password (min. 6 characters).',
    writeOnly: true,
  })
  @IsString()
  @MinLength(6)
  password: string;
}
