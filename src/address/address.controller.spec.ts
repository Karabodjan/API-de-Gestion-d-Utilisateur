import { Test, TestingModule } from '@nestjs/testing';
import { AddressController } from './address.controller';
import { AddressService } from './address.service';
import { AddressSearchQuery } from './dto/address-search.query';
import { AddressResult } from './types/address-result.type';
import { CacheModule } from '@nestjs/cache-manager'; 

describe('AddressController', () => {
  let controller: AddressController;
  let service: AddressService;

  const addressServiceMock = {
    search: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [
        CacheModule.register(),
      ],
      controllers: [AddressController],
      providers: [
        {
          provide: AddressService,
          useValue: addressServiceMock,
        },
      ],
    }).compile();

    controller = module.get<AddressController>(AddressController);
    service = module.get<AddressService>(AddressService);

    jest.clearAllMocks();
  });

  it('deve chamar AddressService.search com q e limit e retornar o resultado', async () => {
    const query: AddressSearchQuery = { q: '10 rue de la paix', limit: 5 };
    const expected: AddressResult[] = [
      {
        label: '10 Rue de la Paix 75002 Paris',
        type: 'housenumber',
        score: 0.9,
        longitude: 2.331,
        latitude: 48.869,
        number: '10',
        street: 'Rue de la Paix',
        city: 'Paris',
        postcode: '75002',
        context: '75, Paris, Île-de-France',
      },
    ];

    addressServiceMock.search.mockResolvedValue(expected);

    const result = await controller.search(query);

    expect(service.search).toHaveBeenCalledTimes(1);
    expect(service.search).toHaveBeenCalledWith('10 rue de la paix', 5);
    expect(result).toEqual(expected);
  });

  it('deve passar string vazia se query.q for undefined', async () => {
    const query: AddressSearchQuery = { q: undefined, limit: 3 } as any;
    const expected: AddressResult[] = [];

    addressServiceMock.search.mockResolvedValue(expected);

    const result = await controller.search(query);

    expect(service.search).toHaveBeenCalledWith('', 3);
    expect(result).toEqual(expected);
  });
});
