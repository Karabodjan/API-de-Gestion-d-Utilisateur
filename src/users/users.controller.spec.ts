import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { BadRequestException } from '@nestjs/common';
import { Role } from '@prisma/client';

describe('UsersController', () => {
  let controller: UsersController;
  let usersService: UsersService;

  const usersServiceMock = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: usersServiceMock,
        },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
    usersService = module.get<UsersService>(UsersService);

    jest.clearAllMocks();
  });

  // ---------- PARTIE ADMIN (global users) ----------

  it('create deve chamar UsersService.create com o DTO e retornar o resultado', async () => {
    const dto: CreateUserDto = {
      email: 'test@example.com',
      password: 'secret123',
      name: 'Test User',
      role: Role.USER,
    };

    const createdUser = { id: '1', ...dto };

    usersServiceMock.create.mockResolvedValue(createdUser);

    const result = await controller.create(dto);

    expect(usersService.create).toHaveBeenCalledTimes(1);
    expect(usersService.create).toHaveBeenCalledWith(dto);
    expect(result).toEqual(createdUser);
  });

  it('findAll deve converter page e pageSize para number e chamar UsersService.findAll', async () => {
    const users = [{ id: '1' }, { id: '2' }];
    usersServiceMock.findAll.mockResolvedValue(users);

    // chama sem argumentos para usar os defaults '1' e '20'
    const result = await controller.findAll();

    expect(usersService.findAll).toHaveBeenCalledTimes(1);
    expect(usersService.findAll).toHaveBeenCalledWith(1, 20);
    expect(result).toEqual(users);
  });

  it('findOne (admin) deve chamar UsersService.findOne com o id', async () => {
    const user = { id: '123', email: 'user@example.com' };
    usersServiceMock.findOne.mockResolvedValue(user);

    const result = await controller.findOne('123');

    expect(usersService.findOne).toHaveBeenCalledWith('123');
    expect(result).toEqual(user);
  });

  it('update (admin) deve chamar UsersService.update com id e dto', async () => {
    const dto: UpdateUserDto = { name: 'Novo Nome' };
    const updated = { id: '123', name: 'Novo Nome' };

    usersServiceMock.update.mockResolvedValue(updated);

    const result = await controller.update('123', dto);

    expect(usersService.update).toHaveBeenCalledWith('123', dto);
    expect(result).toEqual(updated);
  });

  it('remove (admin) deve chamar UsersService.remove com o id', async () => {
    const removed = { id: '123' };
    usersServiceMock.remove.mockResolvedValue(removed);

    const result = await controller.remove('123');

    expect(usersService.remove).toHaveBeenCalledWith('123');
    expect(result).toEqual(removed);
  });

  // ---------- PARTIE PROFIL (USER / GUEST) ----------

  it('getMe deve usar req.user.userId e chamar UsersService.findOne', async () => {
    const req: any = {
      user: {
        userId: 'user-123',
        role: Role.USER,
      },
    };

    const user = { id: 'user-123', email: 'me@example.com' };
    usersServiceMock.findOne.mockResolvedValue(user);

    const result = await controller.getMe(req);

    expect(usersService.findOne).toHaveBeenCalledWith('user-123');
    expect(result).toEqual(user);
  });

  it('updateMe (USER) deve remover o campo role do dto antes de chamar UsersService.update', async () => {
    const req: any = {
      user: {
        userId: 'user-123',
        role: Role.USER, 
      },
    };

    const dto: UpdateUserDto = {
      name: 'Novo Nome',
      role: Role.ADMIN, // tentativa de escalar privilégio
    } as any;

    const updated = { id: 'user-123', name: 'Novo Nome', role: Role.USER };

    usersServiceMock.update.mockResolvedValue(updated);

    const result = await controller.updateMe(req, dto);

    // o controller deve ter removido o role antes de chamar o service
    expect(usersService.update).toHaveBeenCalledTimes(1);
    expect(usersService.update).toHaveBeenCalledWith('user-123', {
      name: 'Novo Nome',
    });
    expect(result).toEqual(updated);
  });

  it('updateMe (ADMIN) deve permitir modificar o role', async () => {
    const req: any = {
      user: {
        userId: 'admin-1',
        role: Role.ADMIN,
      },
    };

    const dto: UpdateUserDto = {
      name: 'Admin 2',
      role: Role.USER, 
    } as any;

    const updated = { id: 'admin-1', name: 'Admin 2', role: Role.USER };

    usersServiceMock.update.mockResolvedValue(updated);

    const result = await controller.updateMe(req, dto);

    expect(usersService.update).toHaveBeenCalledWith('admin-1', dto);
    expect(result).toEqual(updated);
  });

  it('updateMe deve lançar BadRequestException se dto estiver vazio', () => {
    const req: any = {
      user: {
        userId: 'user-123',
        role: Role.USER,
      },
    };

    // dto vazio → safeDto = {} → Object.keys(...).length === 0 → erro
    expect(() => controller.updateMe(req, {} as any)).toThrow(
      BadRequestException,
    );
  });
});
