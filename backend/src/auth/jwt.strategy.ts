import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Request } from 'express';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { SESSION_COOKIE } from '../config/app-config';
import { PrismaService } from '../prisma/prisma.service';

const fromCookie = (req: Request) => (req?.cookies?.[SESSION_COOKIE] as string | undefined) || null;

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService, private prisma: PrismaService) {
    super({
      // httpOnly cookie for the web app; bearer header kept for scripts and tests.
      jwtFromRequest: ExtractJwt.fromExtractors([fromCookie, ExtractJwt.fromAuthHeaderAsBearerToken()]),
      ignoreExpiration: false,
      secretOrKey: config.getOrThrow<string>('JWT_SECRET'),
    });
  }

  async validate(payload: { sub: string; tokenVersion: number; purpose?: string }) {
    if (payload.purpose) throw new UnauthorizedException('Session expired');
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, name: true, role: true, tokenVersion: true },
    });
    if (!user || user.tokenVersion !== payload.tokenVersion) throw new UnauthorizedException('Session expired');
    // Role is read from the database so promotions/demotions apply immediately.
    return { id: user.id, email: user.email, name: user.name, role: user.role };
  }
}
