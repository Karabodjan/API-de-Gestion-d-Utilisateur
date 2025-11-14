/**
 * DTO pour les paramètres de recherche d’adresses.
 * Il est utilisé pour valider et typer les query params de /address/search.
 */

import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class AddressSearchQuery {
  @ApiPropertyOptional({
    description: 'Free-text search: street, city, postcode, etc.',
    example: '10 rue de la Paix Paris',
  })
  @IsString()
  @IsOptional()
  q?: string;

  @ApiPropertyOptional({
    description: 'Maximum number of results (1–15).',
    example: 5,
    default: 5,
  })
  @IsOptional()
  @Transform(({ value }) => Number(value))
  @IsInt()
  @Min(1)
  @Max(15)
  limit: number = 5;
}
