/**
 * Fichier principal de démarrage de l'application NestJS.
 * Il initialise l'application, applique les configurations globales
 * (préfixe des routes, validation) et met en place la documentation Swagger.
 */

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser'; 

import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api/v1');
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }),
  );

  app.use(cookieParser()); 

  const config = new DocumentBuilder()
    .setTitle('User-Api')
    .setDescription('Documentation API')
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Paste your Access Token here (without the word "Bearer").',
      },
      'access-token',
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/v1/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  await app.listen(3000);
  console.log('API       -> http://localhost:3000/api/v1');
  console.log('Swagger   -> http://localhost:3000/api/v1/docs');
}
bootstrap();
