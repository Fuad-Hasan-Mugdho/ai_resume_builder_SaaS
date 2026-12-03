import { BadRequestException, Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { User } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { createHash, randomBytes } from 'crypto';
import { Response } from 'express';
import { appConfig, SESSION_COOKIE, SESSION_DAYS } from '../config/app-config';
import { MailService } from '../mail/mail.service';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

const RESET_TTL_MINUTES = 60;
const VERIFY_TTL_HOURS = 48;

export type PublicUser = {
  id: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
  emailVerified: boolean;
  hasPassword: boolean;
  googleLinked: boolean;
  createdAt: Date;
};

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(private prisma: PrismaService, private jwt: JwtService, private mail: MailService) {}

  // ---------- sessions ----------

  issueSession(res: Response, user: Pick<User, 'id' | 'email' | 'role' | 'tokenVersion'>) {
    const token = this.jwt.sign(
      { sub: user.id, email: user.email, role: user.role, tokenVersion: user.tokenVersion },
      { expiresIn: `${SESSION_DAYS}d` },
    );
    res.cookie(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: appConfig.cookieSecure,
      domain: appConfig.cookieDomain,
      path: '/',
      maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000,
    });
    return token;
  }

  clearSession(res: Response) {
    res.clearCookie(SESSION_COOKIE, { httpOnly: true, sameSite: 'lax', secure: appConfig.cookieSecure, domain: appConfig.cookieDomain, path: '/' });
  }

  toPublic(user: User): PublicUser {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      emailVerified: Boolean(user.emailVerifiedAt),
      hasPassword: Boolean(user.password),
      googleLinked: Boolean(user.googleId),
      createdAt: user.createdAt,
    };
  }

  // ---------- email + password ----------

  async register(dto: RegisterDto) {
    const exists = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (exists) throw new BadRequestException('An account with this email already exists. Try logging in instead.');
    const user = await this.prisma.user.create({
      data: { name: dto.name, email: dto.email, password: await bcrypt.hash(dto.password, 12), lastLoginAt: new Date() },
    });
    await this.sendVerification(user).catch((error) => this.logger.error('Verification e-mail failed', error));
    return user;
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    // Always run bcrypt to keep timing similar for unknown e-mails.
    const ok = await bcrypt.compare(dto.password, user?.password || '$2b$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinva');
    if (!user || !user.password || !ok) {
      if (user && !user.password) throw new UnauthorizedException('This account uses Google sign-in. Continue with Google instead.');
      throw new UnauthorizedException('Email or password is incorrect');
    }
    return this.prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  }

  async changePassword(userId: string, currentPassword: string | undefined, newPassword: string) {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
    if (user.password && !(currentPassword && (await bcrypt.compare(currentPassword, user.password)))) {
      throw new BadRequestException('Current password is incorrect');
    }
    return this.prisma.user.update({
      where: { id: userId },
      data: { password: await bcrypt.hash(newPassword, 12), tokenVersion: { increment: 1 } },
    });
  }

  async forgotPassword(email: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (user) {
      const token = await this.createToken(user.id, 'RESET', RESET_TTL_MINUTES * 60 * 1000);
      const url = `${appConfig.appUrl}/auth/reset-password?token=${token}`;
      await this.mail.send(user.email, 'Reset your ResumeAI password', 'Reset your password', [
        `Hi ${user.name.split(' ')[0]},`,
        `We received a request to reset your password. This link is valid for ${RESET_TTL_MINUTES} minutes and can be used once.`,
        'If you did not request this, you can safely ignore this e-mail.',
      ], { label: 'Choose a new password', url });
    }
    return { message: 'If an account exists for this email, a reset link has been sent.' };
  }

  async resetPassword(token: string, newPassword: string) {
    const record = await this.consumeToken(token, 'RESET');
    await this.prisma.user.update({
      where: { id: record.userId },
      // Possessing the e-mailed link also proves e-mail ownership.
      data: { password: await bcrypt.hash(newPassword, 12), tokenVersion: { increment: 1 }, emailVerifiedAt: new Date() },
    });
    return { message: 'Password updated. You can now log in with your new password.' };
  }

  // ---------- e-mail verification ----------

  async sendVerification(user: Pick<User, 'id' | 'email' | 'name' | 'emailVerifiedAt'>) {
    if (user.emailVerifiedAt) return;
    await this.prisma.passwordResetToken.deleteMany({ where: { userId: user.id, purpose: 'VERIFY', usedAt: null } });
    const token = await this.createToken(user.id, 'VERIFY', VERIFY_TTL_HOURS * 60 * 60 * 1000);
    const url = `${appConfig.appUrl}/auth/verify-email?token=${token}`;
    await this.mail.send(user.email, 'Confirm your email for ResumeAI Pro', 'Confirm your email address', [
      `Welcome to ResumeAI Pro, ${user.name.split(' ')[0]}!`,
      'Please confirm your email address so we can keep your account secure and send payment updates.',
    ], { label: 'Confirm email', url });
  }

  async resendVerification(userId: string) {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
    if (user.emailVerifiedAt) return { message: 'Your email is already verified.' };
    await this.sendVerification(user);
    return { message: 'Verification email sent. Please check your inbox.' };
  }

  async verifyEmail(token: string) {
    const record = await this.consumeToken(token, 'VERIFY');
    await this.prisma.user.update({ where: { id: record.userId }, data: { emailVerifiedAt: new Date() } });
    return { message: 'Email verified. Thank you!' };
  }

  // ---------- profile ----------

  async profile(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException('Session expired');
    return this.toPublic(user);
  }

  async updateProfile(userId: string, name: string) {
    return this.toPublic(await this.prisma.user.update({ where: { id: userId }, data: { name } }));
  }

  async revokeSessions(userId: string) {
    await this.prisma.user.update({ where: { id: userId }, data: { tokenVersion: { increment: 1 } } });
  }

  async deleteAccount(userId: string, password?: string) {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
    if (user.password && !(password && (await bcrypt.compare(password, user.password)))) {
      throw new BadRequestException('Password is incorrect');
    }
    if (user.role === 'ADMIN' && (await this.prisma.user.count({ where: { role: 'ADMIN' } })) <= 1) {
      throw new BadRequestException('The last administrator account cannot be deleted');
    }
    await this.prisma.user.delete({ where: { id: userId } });
  }

  // ---------- Google ----------

  async upsertGoogleUser(profile: { googleId: string; email: string; name: string; emailVerified: boolean }) {
    const email = profile.email.trim().toLowerCase();
    const byGoogle = await this.prisma.user.findUnique({ where: { googleId: profile.googleId } });
    if (byGoogle) return this.prisma.user.update({ where: { id: byGoogle.id }, data: { lastLoginAt: new Date() } });
    const byEmail = await this.prisma.user.findUnique({ where: { email } });
    if (byEmail) {
      // Only link when Google has verified the address, otherwise an attacker could claim an account.
      if (!profile.emailVerified) throw new UnauthorizedException('Your Google email is not verified');
      return this.prisma.user.update({
        where: { id: byEmail.id },
        data: { googleId: profile.googleId, emailVerifiedAt: byEmail.emailVerifiedAt || new Date(), lastLoginAt: new Date() },
      });
    }
    return this.prisma.user.create({
      data: {
        email,
        name: profile.name || email.split('@')[0],
        googleId: profile.googleId,
        emailVerifiedAt: profile.emailVerified ? new Date() : null,
        lastLoginAt: new Date(),
      },
    });
  }

  // ---------- tokens ----------

  private async createToken(userId: string, purpose: 'RESET' | 'VERIFY', ttlMs: number) {
    if (purpose === 'RESET') await this.prisma.passwordResetToken.deleteMany({ where: { userId, purpose, usedAt: null } });
    const token = randomBytes(32).toString('hex');
    await this.prisma.passwordResetToken.create({
      data: { userId, purpose, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + ttlMs) },
    });
    return token;
  }

  private async consumeToken(token: string, purpose: 'RESET' | 'VERIFY') {
    const record = await this.prisma.passwordResetToken.findUnique({ where: { tokenHash: hashToken(token) } });
    if (!record || record.purpose !== purpose || record.usedAt || record.expiresAt <= new Date()) {
      throw new BadRequestException(purpose === 'RESET' ? 'This reset link is invalid or has expired. Please request a new one.' : 'This verification link is invalid or has expired.');
    }
    await this.prisma.passwordResetToken.update({ where: { id: record.id }, data: { usedAt: new Date() } });
    return record;
  }
}

export function hashToken(token: string) {
  return createHash('sha256').update(token).digest('hex');
}
