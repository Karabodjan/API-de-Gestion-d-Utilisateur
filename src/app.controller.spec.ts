/**
 * Fichier de tests unitaires pour AppController.
 * Il vérifie que le contrôleur racine retourne la réponse attendue.
 */

import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';

describe('AppController', () => {
  let appController: AppController;

  // Avant chaque test, on crée un module de test NestJS
  // avec le contrôleur et le service nécessaires
  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    // Récupère une instance du contrôleur à partir du module de test
    appController = app.get<AppController>(AppController);
  });

  describe('root', () => {
    // Vérifie que la méthode getHello() retourne exactement "Hello World!"
    it('should return "Hello World!"', () => {
      expect(appController.getHello()).toBe('Hello World!');
    });
  });
});
