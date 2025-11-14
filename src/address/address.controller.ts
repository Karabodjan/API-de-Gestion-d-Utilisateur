/**
 * Contrôleur pour la recherche d’adresses.
 * Il interroge un service externe (API tierce) et renvoie des suggestions d’adresses
 * normalisées, avec mise en cache des résultats pour réduire la charge.
 */

import { Controller, Get, Query, UseInterceptors } from '@nestjs/common';
import { CacheInterceptor, CacheTTL } from '@nestjs/cache-manager';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { AddressService } from './address.service';
import { AddressSearchQuery } from './dto/address-search.query';
import { AddressResult } from './types/address-result.type';

@ApiTags('address') 
@UseInterceptors(CacheInterceptor)
@Controller('address') // Préfixe de route : /api/v1/address
export class AddressController {
    constructor(private readonly addresses: AddressService) {}
  @Get('search')
  @CacheTTL(60) 
  @ApiOkResponse({
    description: 'Normalized address suggestions from the French public address API.',
  })
  // Recherche d’adresses à partir d’une chaîne de requête (q) et d’une limite optionnelle
  async search(@Query() query: AddressSearchQuery): Promise<AddressResult[]> {
    return this.addresses.search(query.q ?? '', query.limit);
  }
}
