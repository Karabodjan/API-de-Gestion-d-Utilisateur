import { Module } from '@nestjs/common';
import { CacheModule } from '@nestjs/cache-manager'; 
import { HttpModule } from '@nestjs/axios';
import { AddressService } from './address.service';
import { AddressController } from './address.controller';

@Module({
  imports: [
    HttpModule.register({ timeout: 5000, maxRedirects: 2 }),
    CacheModule.register({
      ttl: 60, 
      max: 200,
    }),
  ],
  controllers: [AddressController],
  providers: [AddressService],
})
export class AddressModule {}
