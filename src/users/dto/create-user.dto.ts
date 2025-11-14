/**
 * DTO de création d'utilisateur.
 * Il définit la structure et les règles de validation
 * des données reçues lors de la création d'un nouvel utilisateur.
 */

import { IsEmail, IsEnum, IsOptional, IsString, MinLength } from 'class-validator';
import { Role } from '@prisma/client';

export class CreateUserDto {
  // Adresse e-mail de l'utilisateur, doit être au bon format
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;

  @IsString()
  name: string;

  // Rôle de l'utilisateur (facultatif), doit correspondre à une valeur de l'énumération Role
  @IsOptional()
  @IsEnum(Role)
  role?: Role;
}
