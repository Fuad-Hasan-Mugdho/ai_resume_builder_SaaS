import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import { appConfig } from './config/app-config';
import { MailService } from './mail/mail.service';
import { PrismaService } from './prisma/prisma.service';

@SkipThrottle()
@Controller()
export class AppController {
  constructor(private prisma: PrismaService, private mail: MailService) {}

  @Get('health')
  async health() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
    } catch {
      throw new ServiceUnavailableException({ status: 'error', database: 'unreachable' });
    }
    return { status: 'ok', service: 'resumeai-api', database: 'ok', timestamp: new Date().toISOString() };
  }

  /** Non-secret settings the web app needs at runtime. */
  @Get('config')
  config() {
    return {
      price: appConfig.price,
      accessDays: appConfig.accessDays,
      paymentNumber: appConfig.paymentNumber,
      paymentNumbers: { BKASH: appConfig.bkashNumber, NAGAD: appConfig.nagadNumber },
      autoVerify: Boolean(appConfig.smsWebhookSecret),
      googleEnabled: appConfig.googleEnabled,
      emailEnabled: this.mail.enabled,
    };
  }
}
