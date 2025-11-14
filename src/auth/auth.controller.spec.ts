import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: AuthService;

  const mockAuthService = {
    register: jest.fn(),
    login: jest.fn(),
    refresh: jest.fn(),
    logout: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: mockAuthService,
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    authService = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should call authService.register and return access_token', async () => {
    const dto = { email: 'test@test.com', password: '123456', name: 'Test' };

    (authService.register as jest.Mock).mockResolvedValue({
      message: 'registered',
      user: { id: '1', email: dto.email, name: dto.name, role: 'USER' },
      access_token: 'access-token',
      refresh_token: 'refresh-token',
    });

    const res: any = { cookie: jest.fn() };

    const result = await controller.register(dto as any, res);

    expect(authService.register).toHaveBeenCalledWith(
      dto.email,
      dto.password,
      dto.name,
    );
    expect(result.access_token).toBe('access-token');
    // refresh_token não aparece no JSON
    expect((result as any).refresh_token).toBeUndefined();
  });

  it('should call authService.login and return access_token', async () => {
    const dto = { email: 'test@test.com', password: '123456' };

    (authService.login as jest.Mock).mockResolvedValue({
      message: 'logged_in',
      user: { id: '1', email: dto.email, name: 'Test', role: 'USER' },
      access_token: 'access-token',
      refresh_token: 'refresh-token',
    });

    const res: any = { cookie: jest.fn() };

    const result = await controller.login(dto as any, res);

    expect(authService.login).toHaveBeenCalledWith(dto.email, dto.password);
    expect(result.access_token).toBe('access-token');
  });

  it('should call authService.refresh using cookie and return new access_token', async () => {
    (authService.refresh as jest.Mock).mockResolvedValue({
      message: 'refreshed',
      access_token: 'new-access',
      refresh_token: 'new-refresh',
    });

    const req: any = { cookies: { refresh_token: 'old-refresh' } };
    const res: any = { cookie: jest.fn() };

    const result = await controller.refresh(req, res);

    expect(authService.refresh).toHaveBeenCalledWith('old-refresh');
    expect(result.access_token).toBe('new-access');
  });

  it('should call authService.logout and clear cookie', async () => {
    (authService.logout as jest.Mock).mockResolvedValue({
      message: 'logged_out',
    });

    const req: any = { user: { userId: '1' } };
    const res: any = { clearCookie: jest.fn() };

    const result = await controller.logout(req, res);

    expect(authService.logout).toHaveBeenCalledWith('1');
    expect(res.clearCookie).toHaveBeenCalledWith('refresh_token');
    expect(result.message).toBe('logged_out');
  });
});
