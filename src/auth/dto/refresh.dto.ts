/**
 * DTO utilisé pour demander de nouveaux tokens
 * à partir d'un refresh token valide.
 */

import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RefreshDto {
  @ApiProperty({
    description: 'Refresh token JWT',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    writeOnly: true,
  })
  @IsString()
  refresh_token: string;
}