/**
 * Service métier pour la gestion des utilisateurs.
 * Il encapsule toute la logique d’accès à la base de données via Prisma
 * et applique les règles de sécurité (hash du mot de passe, sélection des champs publics, etc.).
 */

import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcryptjs';

const publicUser = {
  id: true,
  email: true,
  name: true,
  role: true,
  createdAt: true,
  updatedAt: true,
};

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  // Crée un utilisateur en hashant le mot de passe avant l’enregistrement
  async create(data: { email: string; password: string; name: string; role?: any }) {
    const password = await bcrypt.hash(data.password, 10);
    return this.prisma.user.create({
      data: { ...data, password },
      select: publicUser,
    });
  }

  // Retourne une liste paginée d'utilisateurs, triés par date de création décroissante
  findAll(page = 1, pageSize = 20) {
    // Sécurise les valeurs de pagination (min 1, max 200)
    const take = Math.min(Math.max(+pageSize, 1), 200);
    const skip = Math.max((+page - 1) * take, 0);

    return this.prisma.user.findMany({
      skip,
      take,
      orderBy: { createdAt: 'desc' },
      select: publicUser,
    });
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: publicUser,
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  // Met à jour un utilisateur ; si le mot de passe est fourni, il est re-hashé
  async update(
    id: string,
    data: Partial<{ email: string; password: string; name: string; role: any }>,
  ) {
    if (data.password) {
      data.password = await bcrypt.hash(data.password, 10);
    }
    try {
      return await this.prisma.user.update({
        where: { id },
        data,
        select: publicUser,
      });
    } catch {
      // Si Prisma ne trouve pas l'utilisateur, on renvoie une erreur 404
      throw new NotFoundException('User not found');
    }
  }

  // Supprime un utilisateur ; renvoie un objet de confirmation si tout se passe bien
  async remove(id: string) {
    try {
      await this.prisma.user.delete({
        where: { id },
      });
      return { success: true };
    } catch {
      throw new NotFoundException('User not found');
    }
  }
}
