/**
 * Contrôleur racine de l'application.
 * Il expose un endpoint simple permettant de vérifier que l'API répond.
 */

import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { ApiTags, ApiOkResponse } from '@nestjs/swagger';

@ApiTags('root')
@Controller()
export class AppController {
  // Injecte le service racine pour déléguer la logique métier simple
  constructor(private readonly appService: AppService) {}

  // Endpoint GET racine (avec le préfixe global, ex : /api/v1)
  @Get()
  @ApiOkResponse({ description: 'Health/root endpoint.' })
  getHello(): string {
    // Retourne un message simple pour tester que l’application fonctionne
    return this.appService.getHello();
  }
}
