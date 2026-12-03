import { Body, Controller, Delete, Get, HttpCode, NotFoundException, Patch, Post, Req, Res, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { Request, Response } from 'express';
import { CurrentUser, AuthUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { appConfig } from '../config/app-config';
import { AuthService } from './auth.service';
import { ChangePasswordDto, DeleteAccountDto, ForgotPasswordDto, LoginDto, ResetPasswordDto, TokenDto, UpdateProfileDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { GoogleAuthGuard } from './google.strategy';

@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}

  @Post('register')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  async register(@Body() dto: RegisterDto, @Res({ passthrough: true }) res: Response) {
    const user = await this.auth.register(dto);
    this.auth.issueSession(res, user);
    return { user: this.auth.toPublic(user) };
  }

  @Post('login')
  @HttpCode(200)
  @Throttle({ default: { limit: 8, ttl: 60000 } })
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
    const user = await this.auth.login(dto);
    this.auth.issueSession(res, user);
    return { user: this.auth.toPublic(user) };
  }

  @Post('logout')
  @HttpCode(200)
  logout(@Res({ passthrough: true }) res: Response) {
    this.auth.clearSession(res);
    return { message: 'Signed out' };
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout-all')
  @HttpCode(200)
  async logoutAll(@CurrentUser() user: AuthUser, @Res({ passthrough: true }) res: Response) {
    await this.auth.revokeSessions(user.id);
    this.auth.clearSession(res);
    return { message: 'Signed out from every device' };
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  me(@CurrentUser() user: AuthUser) {
    return this.auth.profile(user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('profile')
  updateProfile(@CurrentUser() user: AuthUser, @Body() dto: UpdateProfileDto) {
    return this.auth.updateProfile(user.id, dto.name);
  }

  @UseGuards(JwtAuthGuard)
  @Post('change-password')
  @HttpCode(200)
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  async changePassword(@CurrentUser() user: AuthUser, @Body() dto: ChangePasswordDto, @Res({ passthrough: true }) res: Response) {
    const updated = await this.auth.changePassword(user.id, dto.currentPassword, dto.newPassword);
    // Other devices are signed out; keep this one signed in.
    this.auth.issueSession(res, updated);
    return { message: 'Password updated' };
  }

  @UseGuards(JwtAuthGuard)
  @Delete('account')
  @Throttle({ default: { limit: 3, ttl: 60000 } })
  async deleteAccount(@CurrentUser() user: AuthUser, @Body() dto: DeleteAccountDto, @Res({ passthrough: true }) res: Response) {
    await this.auth.deleteAccount(user.id, dto.password);
    this.auth.clearSession(res);
    return { message: 'Your account and all data have been deleted' };
  }

  @Post('forgot-password')
  @HttpCode(200)
  @Throttle({ default: { limit: 3, ttl: 60000 } })
  forgot(@Body() dto: ForgotPasswordDto) {
    return this.auth.forgotPassword(dto.email);
  }

  @Post('reset-password')
  @HttpCode(200)
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  reset(@Body() dto: ResetPasswordDto) {
    return this.auth.resetPassword(dto.token, dto.newPassword);
  }

  @Post('verify-email')
  @HttpCode(200)
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  verify(@Body() dto: TokenDto) {
    return this.auth.verifyEmail(dto.token);
  }

  @UseGuards(JwtAuthGuard)
  @Post('resend-verification')
  @HttpCode(200)
  @Throttle({ default: { limit: 2, ttl: 60000 } })
  resend(@CurrentUser() user: AuthUser) {
    return this.auth.resendVerification(user.id);
  }

  @Get('google')
  googleStart(@Req() _req: Request) {
    if (!appConfig.googleEnabled) throw new NotFoundException('Google sign-in is not configured');
  }

  @Get('google/callback')
  async googleCallback(@Req() req: Request, @Res() res: Response) {
    const profile = req.user as { googleId: string; email: string; name: string; emailVerified: boolean } | undefined;
    if (!profile?.email) return res.redirect(`${appConfig.appUrl}/auth/login?error=google`);
    try {
      const user = await this.auth.upsertGoogleUser(profile);
      this.auth.issueSession(res, user);
      return res.redirect(`${appConfig.appUrl}${user.role === 'ADMIN' ? '/admin' : '/dashboard'}`);
    } catch {
      return res.redirect(`${appConfig.appUrl}/auth/login?error=google`);
    }
  }
}

// Guards are attached here so the Google routes are only active when configured.
if (appConfig.googleEnabled) {
  const proto = AuthController.prototype as unknown as Record<string, unknown>;
  UseGuards(GoogleAuthGuard)(proto, 'googleStart', Object.getOwnPropertyDescriptor(proto, 'googleStart')!);
  UseGuards(GoogleAuthGuard)(proto, 'googleCallback', Object.getOwnPropertyDescriptor(proto, 'googleCallback')!);
}
