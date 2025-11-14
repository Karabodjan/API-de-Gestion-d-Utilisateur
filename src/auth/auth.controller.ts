import { Body, Controller, Post, UseGuards, Req, Res } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { AuthGuard } from '@nestjs/passport';
import {
  ApiTags,
  ApiOkResponse,
  ApiCreatedResponse,
  ApiBearerAuth,
  ApiBody,
} from '@nestjs/swagger';
import type { Response, Request } from 'express';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}

  // /auth/register
  @Post('register')
  @ApiCreatedResponse({ description: 'User successfully registered.' })
  @ApiBody({ type: RegisterDto })
  async register(
    @Body() dto: RegisterDto,
    @Res({ passthrough: true }) res?: Response, // 👈 opcional
  ) {
    const result = await this.auth.register(dto.email, dto.password, dto.name);

    // coloca o refresh_token num cookie HttpOnly se o Response existir
    if (res) {
      this.setRefreshCookie(res, result.refresh_token);
    }

    // não devolve o refresh_token no JSON
    return {
      message: result.message,
      user: result.user,
      access_token: result.access_token,
    };
  }

  // /auth/login
  @Post('login')
  @ApiOkResponse({ description: 'Successful login; returns access token.' })
  @ApiBody({ type: LoginDto })
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res?: Response, // 👈 opcional
  ) {
    const result = await this.auth.login(dto.email, dto.password);

    if (res) {
      this.setRefreshCookie(res, result.refresh_token);
    }

    return {
      message: result.message,
      user: result.user,
      access_token: result.access_token,
    };
  }

  @Post('refresh')
  @ApiOkResponse({
    description: 'New access token issued from refresh token cookie.',
  })
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res?: Response,
  ) {
    const refreshToken = req.cookies?.['refresh_token'];
    const result = await this.auth.refresh(refreshToken);

    if (res) {
      this.setRefreshCookie(res, result.refresh_token);
    }

    return {
      message: result.message,
      access_token: result.access_token,
    };
  }

  // /auth/logout
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth('access-token')
  @Post('logout')
  @ApiOkResponse({ description: 'Session invalidated.' })
  async logout(
    @Req() req: any,
    @Res({ passthrough: true }) res?: Response,
  ) {
    await this.auth.logout(req.user.userId);

    if (res) {
      res.clearCookie('refresh_token');
    }

    return { message: 'logged_out' };
  }

  /**
   *  cookie HttpOnly para o refresh token.
   */
  private setRefreshCookie(res: Response, refreshToken: string) {
    if (!refreshToken) return;

    res.cookie('refresh_token', refreshToken, {
      httpOnly: true,
      secure: false, //
      sameSite: 'lax',
      path: '/api/v1/auth',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
  }
}
