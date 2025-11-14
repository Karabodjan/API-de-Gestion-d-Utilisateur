/**
 * DTO utilisé pour l'enregistrement d'un nouvel utilisateur.
 * Il définit les données nécessaires lors de l'inscription.
 */

import { IsEmail, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  // Adresse e-mail unique de l'utilisateur
  @ApiProperty({
    example: 'alice@example.com',
    description: 'Unique user email address.',
  })
  @IsEmail()
  email: string;

  // Mot de passe de l'utilisateur, non retourné dans les réponses (writeOnly)
  @ApiProperty({
    example: 'Str0ngP@ss!',
    description: 'User password (min. 6 characters).',
    minLength: 6,
    writeOnly: true,
  })
  @IsString()
  @MinLength(6)
  password: string;

  // Nom d'affichage de l'utilisateur (profil)
  @ApiProperty({
    example: 'Alice',
    description: 'Display name for the user profile.',
  })
  @IsString()
  name: string;
}
