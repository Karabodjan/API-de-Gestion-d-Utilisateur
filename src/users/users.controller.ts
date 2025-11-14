/**
 * Contrôleur HTTP pour la ressource "users".
 * Gère les opérations d’administration et de profil utilisateur.
 */

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
  Req,
  BadRequestException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import {
  ApiBearerAuth,
  ApiTags,
  ApiOkResponse,
  ApiCreatedResponse,
} from '@nestjs/swagger';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { Role } from '@prisma/client';

@ApiTags('users')
@ApiBearerAuth('access-token')
// Toutes les routes sont protégées par JWT + guard de rôles
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  // ---------- PARTIE ADMIN (global users) ----------

  @Post()
  @ApiCreatedResponse({ description: 'Utilisateur créé (admin only).' })
  @Roles(Role.ADMIN)
  create(@Body() dto: CreateUserDto) {
    return this.users.create(dto);
  }

  @Get()
  @ApiOkResponse({ description: 'Liste paginée des utilisateurs (admin only).' })
  @Roles(Role.ADMIN)
  findAll(@Query('page') page = '1', @Query('pageSize') pageSize = '20') {
    return this.users.findAll(+page, +pageSize);
  }

  // ---------- PARTIE PROFIL (USER / GUEST) ----------

  @Get('me')
  @ApiOkResponse({ description: 'Profil de l’utilisateur connecté.' })
  // ADMIN, USER et GUEST peuvent consulter leurs propres informations
  @Roles(Role.ADMIN, Role.USER, Role.GUEST)
  getMe(@Req() req: any) {
    return this.users.findOne(req.user.userId);
  }

  @Patch('me')
  @ApiOkResponse({ description: 'Profil mis à jour (sauf rôle).' })
  // Seuls ADMIN et USER peuvent modifier leur profil
  @Roles(Role.ADMIN, Role.USER)
  updateMe(@Req() req: any, @Body() dto: UpdateUserDto) {
    // On s’assure que dto est au moins un objet vide
    const safeDto: any = dto ?? {};

    // Si aucun champ n’est fourni, on renvoie une erreur claire
    if (Object.keys(safeDto).length === 0) {
      throw new BadRequestException('No data to update');
    }

    // Si ce n’est pas un ADMIN, on empêche la modification du rôle
    if (req.user.role !== Role.ADMIN) {
      delete safeDto.role;
    }

    // USER/ADMIN mettent à jour uniquement leur propre compte
    return this.users.update(req.user.userId, safeDto);
  }

  // ---------- PARTIE ADMIN (sur un utilisateur précis) ----------

  @Get(':id')
  @ApiOkResponse({ description: 'Détail d’un utilisateur (admin only).' })
  @Roles(Role.ADMIN)
  findOne(@Param('id') id: string) {
    return this.users.findOne(id);
  }

  @Patch(':id')
  @ApiOkResponse({ description: 'Utilisateur mis à jour (admin only).' })
  @Roles(Role.ADMIN)
  update(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    // L’ADMIN peut tout modifier, y compris le rôle
    return this.users.update(id, dto);
  }

  @Delete(':id')
  @ApiOkResponse({ description: 'Utilisateur supprimé (admin only).' })
  @Roles(Role.ADMIN)
  remove(@Param('id') id: string) {
    return this.users.remove(id);
  }
}
