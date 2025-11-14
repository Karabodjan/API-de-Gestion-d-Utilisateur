/**
 * Module fonctionnel responsable de la gestion des utilisateurs.
 * Il regroupe le contrôleur, le service et dépend du module Prisma
 * pour accéder à la base de données.
 */

import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { RolesGuard } from '../auth/roles.guard';

@Module({
  imports: [PrismaModule],
  providers: [UsersService, RolesGuard],
  controllers: [UsersController],
})
export class UsersModule {}
