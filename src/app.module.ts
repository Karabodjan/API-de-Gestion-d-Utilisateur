/**
 * Module racine de l'application.
 * Il centralise la configuration globale et assemble les modules fonctionnels
 * (utilisateurs, authentification, adresses, etc.).
 */

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AddressModule } from './address/address.module';

@Module({
  imports: [
    // Charge les variables d'environnement (.env) et les rend accessibles partout
    ConfigModule.forRoot({ isGlobal: true }),

    // Configure une limitation globale du nombre de requêtes par adresse IP
    ThrottlerModule.forRoot([
      {
        ttl: Number(process.env.THROTTLE_TTL || 10),   // Durée de la fenêtre en secondes
        limit: Number(process.env.THROTTLE_LIMIT || 10), // Nombre max de requêtes par IP
      },
    ]),

    PrismaModule,
    UsersModule,
    AuthModule,
    AddressModule,
  ],
  // Contrôleurs rattachés au module racine
  controllers: [AppController],
  providers: [

    AppService,

    // Applique le garde de limitation de débit (Throttler) à l'ensemble de l'application
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
