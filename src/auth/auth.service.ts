/**
 * Service d'authentification.
 * Il gère l'enregistrement, la connexion, la déconnexion
 * et le rafraîchissement des tokens JWT.
 */

import {
  Injectable,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
  ) {}

  // 1. Enregistrement d'un nouvel utilisateur
  async register(email: string, password: string, name: string) {
    // Hash du mot de passe avant l'enregistrement
    const hash = await bcrypt.hash(password, 10);

    // Création de l'utilisateur en base, rôle USER par défaut
    const user = await this.prisma.user.create({
      data: {
        email,
        password: hash,
        name,
        role: 'USER',
      },
    });

    // Génère les tokens et stocke le hash du refresh token
    const tokens = this.generateTokens(user);
    await this.storeRefreshToken(user.id, tokens.refresh_token);

    // Retourne les informations publiques + tokens
    return {
      message: 'registered',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      ...tokens,
    };
  }

  // 2. Connexion d'un utilisateur existant
  async login(email: string, password: string) {
    // Recherche de l'utilisateur par e-mail
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Comparaison du mot de passe fourni avec le hash en base
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Génère les tokens et stocke le hash du refresh token
    const tokens = this.generateTokens(user);
    await this.storeRefreshToken(user.id, tokens.refresh_token);

    return {
      message: 'logged_in',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      ...tokens,
    };
  }

  // 3. Déconnexion : invalide la session en effaçant le refresh token stocké
  async logout(userId: string) {
    await this.prisma.user.update({
      where: { id: userId },
      data: { refreshTokenHash: null },
    });
    return { message: 'logged_out' };
  }

  // 4. Rafraîchissement des tokens à partir d’un refresh token valide
  async refresh(refreshToken: string) {
    // Vérifie la validité cryptographique du refresh token (signature + expiration)
    let payload: any;
    try {
      payload = this.jwt.verify(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET,
      });
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }

    // Récupère l'utilisateur associé au token
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
    });
    if (!user || !user.refreshTokenHash) {
      throw new UnauthorizedException('No active session');
    }

    // Vérifie que le refresh token fourni correspond au hash stocké
    const match = await bcrypt.compare(refreshToken, user.refreshTokenHash);
    if (!match) {
      throw new ForbiddenException('Refresh token no longer valid');
    }

    // Génère de nouveaux tokens et met à jour le hash du refresh token (rotation)
    const tokens = this.generateTokens(user);
    await this.storeRefreshToken(user.id, tokens.refresh_token);

    return {
      message: 'refreshed',
      ...tokens,
    };
  }



  // Génère un access token et un refresh token à partir d'un utilisateur
  generateTokens(user: any) {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const access_token = this.jwt.sign(payload, {
      secret: process.env.JWT_ACCESS_SECRET,
      expiresIn: (process.env.JWT_ACCESS_EXPIRES_IN || '15m') as any,
    });

    const refresh_token = this.jwt.sign(payload, {
      secret: process.env.JWT_REFRESH_SECRET,
      expiresIn: (process.env.JWT_REFRESH_EXPIRES_IN || '7d') as any,
    });

    return {
      access_token,
      refresh_token,
    };
  }

  // Stocke uniquement le hash du refresh token en base
  async storeRefreshToken(userId: string, refreshToken: string) {
    const hash = await bcrypt.hash(refreshToken, 10);

    await this.prisma.user.update({
      where: { id: userId },
      data: { refreshTokenHash: hash },
    });
  }
}
