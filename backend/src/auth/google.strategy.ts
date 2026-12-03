import { ExecutionContext, Injectable } from '@nestjs/common';
import { AuthGuard, PassportStrategy } from '@nestjs/passport';
import { randomBytes, timingSafeEqual } from 'crypto';
import { Request, Response } from 'express';
import { Profile, Strategy } from 'passport-google-oauth20';
import { appConfig } from '../config/app-config';

export const GOOGLE_STATE_COOKIE = 'ra_oauth_state';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor() {
    super({
      clientID: process.env.GOOGLE_CLIENT_ID || 'disabled',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'disabled',
      callbackURL: `${appConfig.apiPublicUrl}/auth/google/callback`,
      scope: ['email', 'profile'],
    });
  }

  validate(_accessToken: string, _refreshToken: string, profile: Profile) {
    const email = profile.emails?.[0];
    return {
      googleId: profile.id,
      email: email?.value || '',
      emailVerified: Boolean((email as { verified?: boolean | string } | undefined)?.verified === true || (email as { verified?: string } | undefined)?.verified === 'true' || profile._json?.email_verified),
      name: profile.displayName || '',
    };
  }
}

/** Adds a random `state` (stored in a short-lived cookie) to defend against login CSRF. */
@Injectable()
export class GoogleAuthGuard extends AuthGuard('google') {
  async canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest<Request>();
    if (req.path.endsWith('/callback')) {
      const expected = String(req.cookies?.[GOOGLE_STATE_COOKIE] || '');
      const received = String(req.query.state || '');
      const ok = expected.length > 0 && expected.length === received.length && timingSafeEqual(Buffer.from(expected), Buffer.from(received));
      context.switchToHttp().getResponse<Response>().clearCookie(GOOGLE_STATE_COOKIE, { path: '/' });
      if (!ok) {
        context.switchToHttp().getResponse<Response>().redirect(`${appConfig.appUrl}/auth/login?error=google`);
        return false;
      }
    }
    return (await super.canActivate(context)) as boolean;
  }

  getAuthenticateOptions(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest<Request>();
    if (req.path.endsWith('/callback')) return { session: false };
    const state = randomBytes(16).toString('hex');
    context.switchToHttp().getResponse<Response>().cookie(GOOGLE_STATE_COOKIE, state, {
      httpOnly: true, sameSite: 'lax', secure: appConfig.cookieSecure, maxAge: 10 * 60 * 1000, path: '/',
    });
    return { session: false, state, prompt: 'select_account' };
  }
}
