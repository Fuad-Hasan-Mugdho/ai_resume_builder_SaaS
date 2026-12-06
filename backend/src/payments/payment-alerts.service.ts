import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { appConfig } from '../config/app-config';
import { MailService } from '../mail/mail.service';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';

/**
 * Warns the admins when payments sit unverified for too long — usually because
 * the SMS phone is off/offline, or the customer typed a wrong TrxID or number.
 * Each payment triggers at most one alert.
 */
@Injectable()
export class PaymentAlertsService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PaymentAlertsService.name);
  private timer?: NodeJS.Timeout;
  private running = false;

  constructor(private prisma: PrismaService, private mail: MailService, private notifications: NotificationsService) {}

  onModuleInit() {
    if (process.env.NODE_ENV === 'test' || appConfig.pendingAlertMinutes <= 0) return;
    this.timer = setInterval(() => void this.check(), 60_000);
    this.timer.unref();
  }

  onModuleDestroy() {
    if (this.timer) clearInterval(this.timer);
  }

  /** Finds newly stale payments and alerts once; returns how many were reported. */
  async check(now = new Date()) {
    if (this.running) return 0;
    this.running = true;
    try {
      const cutoff = new Date(now.getTime() - appConfig.pendingAlertMinutes * 60_000);
      const stale = await this.prisma.manualPaymentRequest.findMany({
        where: { status: 'PENDING', staleAlertedAt: null, createdAt: { lte: cutoff } },
        select: { id: true, provider: true, transactionId: true, senderNumber: true, amount: true },
        orderBy: { createdAt: 'asc' },
      });
      if (!stale.length) return 0;
      // Claim them first so a slow alert can never be sent twice.
      await this.prisma.manualPaymentRequest.updateMany({ where: { id: { in: stale.map((item) => item.id) }, staleAlertedAt: null }, data: { staleAlertedAt: now } });
      const waiting = await this.prisma.manualPaymentRequest.count({ where: { status: 'PENDING' } });
      await this.send(stale, waiting);
      return stale.length;
    } catch (error) {
      this.logger.error(`Pending-payment check failed: ${(error as Error).message}`);
      return 0;
    } finally {
      this.running = false;
    }
  }

  private async send(stale: Array<{ provider: string; transactionId: string; senderNumber: string; amount: number }>, waiting: number) {
    const minutes = appConfig.pendingAlertMinutes;
    const title = stale.length === 1 ? `A payment has been waiting over ${minutes} min` : `${stale.length} payments have been waiting over ${minutes} min`;
    const hint = appConfig.smsWebhookSecret
      ? 'Check that the SMS phone is on and online, or verify by hand.'
      : 'Please verify them in the admin console.';
    const lines = stale.slice(0, 10).map((item) => `${item.provider} ৳${item.amount} · TrxID ${item.transactionId} · from ${item.senderNumber}`);
    const message = `${hint} ${waiting} payment${waiting === 1 ? '' : 's'} pending in total.`;
    const link = '/admin?tab=payments';

    const admins = await this.prisma.user.findMany({ where: { role: 'ADMIN' }, select: { id: true } });
    await Promise.all(admins.map((admin) => this.notifications.create(admin.id, { type: 'ADMIN_PAYMENTS_WAITING', title, message, link })));

    const notify = process.env.ADMIN_NOTIFY_EMAIL;
    if (notify) void this.mail.send(notify, `⏰ ${title}`, title, [message, ...lines], { label: 'Open admin console', url: `${appConfig.appUrl}${link}` });

    await this.telegram([`⏰ ${title}`, message, '', ...lines, '', `${appConfig.appUrl}${link}`].join('\n'));
  }

  /** Optional instant phone alert through a Telegram bot (free). */
  private async telegram(text: string) {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;
    if (!token || !chatId) return;
    try {
      const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
        signal: AbortSignal.timeout(10_000),
      });
      if (!response.ok) this.logger.warn(`Telegram alert failed: HTTP ${response.status}`);
    } catch (error) {
      this.logger.warn(`Telegram alert failed: ${(error as Error).message}`);
    }
  }
}
