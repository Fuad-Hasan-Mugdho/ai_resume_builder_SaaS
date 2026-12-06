import 'dotenv/config';
import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import cookieParser = require('cookie-parser');
import { json, NextFunction, Request, Response, text, urlencoded } from 'express';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { appConfig } from './config/app-config';

async function bootstrap() {
  const secret = process.env.JWT_SECRET || '';
  if (appConfig.isProduction && (secret.length < 32 || /change|replace|local-development/i.test(secret))) {
    throw new Error('Set a random JWT_SECRET of at least 32 characters before running in production');
  }
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { bodyParser: false });
  app.set('trust proxy', 1);
  app.use(cookieParser());
  app.use(json({ limit: '2mb' }));
  app.use(urlencoded({ extended: true, limit: '2mb' }));
  app.use(text({ type: 'text/plain', limit: '16kb' }));
  app.enableCors({ origin: appConfig.corsOrigins, credentials: true, methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'] });

  const httpLogger = new Logger('HTTP');
  app.use((req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
    // CSRF defence in depth: state-changing requests must come from an allowed origin.
    const origin = req.headers.origin;
    if (origin && !['GET', 'HEAD', 'OPTIONS'].includes(req.method) && !appConfig.corsOrigins.includes(origin) && origin !== appConfig.appUrl) {
      res.status(403).json({ statusCode: 403, message: 'Origin not allowed' });
      return;
    }
    const started = Date.now();
    res.on('finish', () => {
      if (req.originalUrl.includes('/health')) return;
      const line = `${req.method} ${req.originalUrl.split('?')[0]} ${res.statusCode} ${Date.now() - started}ms`;
      if (res.statusCode >= 500) httpLogger.error(line); else httpLogger.log(line);
    });
    next();
  });

  app.setGlobalPrefix('api');
  app.useGlobalFilters(new AllExceptionsFilter());
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: false, transform: true }));
  app.enableShutdownHooks();
  await app.listen(Number(process.env.PORT || 4000));
  new Logger('Bootstrap').log(`API listening on :${process.env.PORT || 4000}`);
}
bootstrap();
