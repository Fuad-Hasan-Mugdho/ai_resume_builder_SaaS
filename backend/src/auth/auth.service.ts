import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';
import { createHash } from 'crypto';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private jwt: JwtService) {}

  async register(dto: RegisterDto) {
    const email = dto.email.trim().toLowerCase();
    const exists = await this.prisma.user.findUnique({ where: { email } });
    if (exists) throw new BadRequestException('Email already in use');

    const user = await this.prisma.user.create({
      data: {
        name: dto.name.trim(),
        email,
        password: await bcrypt.hash(dto.password, 12),
      },
    });

    return this.signToken(user.id, user.email, user.role, user.name, user.tokenVersion);
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email.trim().toLowerCase() } });
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const ok = await bcrypt.compare(dto.password, user.password);
    if (!ok) throw new UnauthorizedException('Invalid credentials');

    return this.signToken(user.id, user.email, user.role, user.name, user.tokenVersion);
  }

  async forgotPassword(email: string) {
    await this.prisma.user.findUnique({ where: { email: email.trim().toLowerCase() }, select: { id: true } });
    return { message: 'If the account exists, contact the site administrator for a one-time reset token.' };
  }

  async resetPassword(token: string, newPassword: string) {
    const resetToken = await this.prisma.passwordResetToken.findUnique({
      where: { tokenHash: this.hashToken(token) },
    });
    if (!resetToken || resetToken.usedAt || resetToken.expiresAt <= new Date()) {
      throw new BadRequestException('Reset token is invalid or expired');
    }
    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: resetToken.userId },
        data: { password: await bcrypt.hash(newPassword, 12), tokenVersion: { increment: 1 } },
      }),
      this.prisma.passwordResetToken.update({ where: { id: resetToken.id }, data: { usedAt: new Date() } }),
    ]);
    return { message: 'Password reset successful' };
  }

  async profile(userId: string) {
    return this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, role: true },
    });
  }

  async updateProfile(userId: string, dto: { name?: string; email?: string }) {
    if (dto.email) {
      const existing = await this.prisma.user.findFirst({ where: { email: dto.email, NOT: { id: userId } } });
      if (existing) throw new BadRequestException('Email already in use');
    }
    return this.prisma.user.update({
      where: { id: userId },
      data: { ...(dto.name ? { name: dto.name.trim() } : {}), ...(dto.email ? { email: dto.email.trim().toLowerCase() } : {}) },
      select: { id: true, name: true, email: true, role: true },
    });
  }

  async revokeSessions(userId: string) {
    await this.prisma.user.update({ where: { id: userId }, data: { tokenVersion: { increment: 1 } } });
    return { message: 'All active sessions have been signed out' };
  }

  private signToken(userId: string, email: string, role: string, name: string, tokenVersion: number) {
    return {
      accessToken: this.jwt.sign({ sub: userId, email, role, tokenVersion }, { expiresIn: '1d' }),
      user: { id: userId, name, email, role },
    };
  }

  private hashToken(token: string) {
    return createHash('sha256').update(token).digest('hex');
  }
}
