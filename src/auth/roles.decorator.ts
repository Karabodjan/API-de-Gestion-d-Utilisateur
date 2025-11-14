/**
 * Décorateur pour déclarer les rôles autorisés sur une route.
 * Exemple : @Roles(Role.ADMIN) ou @Roles(Role.ADMIN, Role.USER)
 */

import { SetMetadata } from '@nestjs/common';
import { Role } from '@prisma/client';

export const ROLES_KEY = 'roles';

export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
