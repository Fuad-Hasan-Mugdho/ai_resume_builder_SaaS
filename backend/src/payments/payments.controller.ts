import { Body, Controller, ForbiddenException, Get, Headers, HttpCode, NotFoundException, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { timingSafeEqual } from 'crypto';
import { appConfig } from '../config/app-config';
import { Throttle } from '@nestjs/throttler';
import { AuthUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { Roles, RolesGuard } from '../common/guards/roles.guard';
import { ManualPaymentDto, ReviewManualPaymentDto } from './dto.payment.dto';
import { PaymentsService } from './payments.service';

type SmsPayload = Record<string, unknown> | string | undefined;

const pick = (payload: Record<string, unknown>, keys: string[]) => {
  for (const key of keys) {
    const value = payload[key];
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return undefined;
};

function sameSecret(given: string | undefined, expected: string) {
  if (!given || !expected) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Receives SMS from an SMS-forwarder app on the phone that holds the bKash/Nagad
 * SIM. Authenticated by SMS_WEBHOOK_SECRET (header x-webhook-secret or ?key=).
 */
@Controller('payments/sms-webhook')
export class SmsWebhookController {
  constructor(private readonly payments: PaymentsService) {}

  @Post()
  @HttpCode(200)
  @Throttle({ default: { limit: 60, ttl: 60000 } })
  receive(@Body() body: SmsPayload, @Headers('x-webhook-secret') header?: string, @Query('key') key?: string) {
    const secret = appConfig.smsWebhookSecret;
    if (!secret) throw new NotFoundException();
    if (!sameSecret(header || key, secret)) throw new ForbiddenException('Invalid webhook secret');
    const payload = typeof body === 'object' && body ? body : {};
    const text = typeof body === 'string' ? body.trim() : pick(payload, ['text', 'message', 'body', 'content', 'msg', 'sms']);
    const sender = pick(payload, ['from', 'sender', 'address', 'phone', 'number', 'originatingAddress']);
    if (!text) return { ok: true, parsed: false, matched: false, reason: 'empty' };
    // Only trust messages that really come from bKash / Nagad, not from a normal phone number.
    if (sender && !appConfig.smsAllowedSenders.includes(sender.toLowerCase())) {
      return { ok: true, parsed: false, matched: false, reason: 'sender not allowed' };
    }
    if (!sender) return { ok: true, parsed: false, matched: false, reason: 'missing sender' };
    return this.payments.ingestSms(sender, text);
  }
}

@UseGuards(JwtAuthGuard)
@Controller('payments')
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  @Post('manual')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  manualPayment(@CurrentUser() user: AuthUser, @Body() dto: ManualPaymentDto) {
    return this.payments.submitManualPayment(user.id, dto);
  }

  @Get('manual/status')
  manualPaymentStatus(@CurrentUser() user: AuthUser) {
    return this.payments.manualPaymentStatus(user.id);
  }
}

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
@Controller('admin/manual-payments')
export class ManualPaymentsAdminController {
  constructor(private readonly payments: PaymentsService) {}

  @Get()
  list(@Query('status') status?: string) {
    return this.payments.listManualPayments(status);
  }

  @Get('sms')
  sms() {
    return this.payments.listPaymentSms();
  }

  @Patch(':id')
  review(@Param('id') id: string, @Body() dto: ReviewManualPaymentDto) {
    return this.payments.reviewManualPayment(id, dto);
  }
}
