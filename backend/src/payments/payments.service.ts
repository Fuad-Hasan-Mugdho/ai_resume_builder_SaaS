import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { appConfig } from '../config/app-config';
import { MailService } from '../mail/mail.service';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';
import { ManualPaymentDto, ReviewManualPaymentDto } from './dto.payment.dto';
import { parsePaymentSms } from './sms-parser';

@Injectable()
export class PaymentsService {
  constructor(private prisma: PrismaService, private mail: MailService, private notifications: NotificationsService) {}

  async submitManualPayment(userId: string, dto: ManualPaymentDto) {
    const resume = await this.prisma.resume.findFirst({ where: { id: dto.resumeId, userId } });
    if (!resume) throw new NotFoundException('Resume not found');
    const existing = await this.prisma.manualPaymentRequest.findFirst({ where: { transactionId: { equals: dto.transactionId, mode: 'insensitive' } } });
    if (existing) throw new BadRequestException('This Transaction ID has already been submitted. Each payment can unlock one CV.');
    const open = await this.prisma.manualPaymentRequest.findFirst({
      where: { resumeId: dto.resumeId, OR: [{ status: 'PENDING' }, { status: 'APPROVED', accessExpiresAt: { gt: new Date() } }] },
    });
    if (open) throw new BadRequestException(open.status === 'PENDING' ? 'A payment for this CV is already waiting for verification.' : 'This CV is already unlocked.');
    const payment = await this.prisma.manualPaymentRequest.create({
      data: { userId, resumeId: dto.resumeId, provider: dto.provider, senderNumber: dto.senderNumber, transactionId: dto.transactionId, amount: appConfig.price },
      include: { user: { select: { name: true, email: true } } },
    });
    // The bKash/Nagad SMS may already be here (it usually arrives before the user submits).
    if (await this.matchSms(payment.transactionId)) {
      return this.prisma.manualPaymentRequest.findUniqueOrThrow({ where: { id: payment.id } });
    }
    const notify = process.env.ADMIN_NOTIFY_EMAIL;
    if (notify) {
      void this.mail.send(notify, `New ৳${payment.amount} payment to verify`, 'A payment is waiting for review', [
        `${payment.user.name} (${payment.user.email}) submitted ${payment.provider} TrxID ${payment.transactionId} from ${payment.senderNumber} for "${resume.title}".`,
      ], { label: 'Open admin console', url: `${appConfig.appUrl}/admin?tab=payments` });
    }
    return payment;
  }

  manualPaymentStatus(userId: string) {
    return this.prisma.manualPaymentRequest.findMany({
      where: { userId },
      include: { resume: { select: { id: true, title: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  listManualPayments(status?: string) {
    return this.prisma.manualPaymentRequest.findMany({
      where: status && ['PENDING', 'APPROVED', 'REJECTED'].includes(status) ? { status: status as 'PENDING' } : undefined,
      include: { user: { select: { id: true, name: true, email: true } }, resume: { select: { id: true, title: true } } },
      orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
      take: 500,
    });
  }

  async reviewManualPayment(id: string, dto: ReviewManualPaymentDto) {
    const payment = await this.prisma.manualPaymentRequest.findUnique({ where: { id }, select: { status: true, resumeId: true } });
    if (!payment) throw new NotFoundException('Payment request not found');
    if (payment.status !== 'PENDING') throw new BadRequestException('This payment has already been reviewed');
    if (!payment.resumeId) throw new BadRequestException('This legacy payment is not linked to a resume');
    if (dto.status === 'REJECTED' && !dto.rejectionNote?.trim()) throw new BadRequestException('Add a short reason so the user knows what to fix');
    const reviewed = await this.finalize(id, dto.status, dto.rejectionNote?.trim() || null, false);
    if (!reviewed) throw new BadRequestException('This payment has already been reviewed');
    return reviewed;
  }

  /**
   * Stores an SMS forwarded from the payment phone and, if it is a bKash/Nagad
   * "money received" message, approves the matching pending payment.
   */
  async ingestSms(sender: string | undefined, text: string) {
    const parsed = parsePaymentSms(text, sender);
    if (!parsed) {
      await this.prisma.paymentSms.create({ data: { sender: sender?.slice(0, 60) || null, body: text.slice(0, 1000) } });
      return { ok: true, parsed: false, matched: false };
    }
    const existing = await this.prisma.paymentSms.findUnique({ where: { transactionId: parsed.transactionId } });
    if (!existing) {
      try {
        await this.prisma.paymentSms.create({
          data: { sender: sender?.slice(0, 60) || null, body: text.slice(0, 1000), provider: parsed.provider, transactionId: parsed.transactionId, amount: parsed.amount, payerNumber: parsed.payerNumber },
        });
      } catch (error) {
        // The forwarder retried and a parallel request stored it first.
        if ((error as { code?: string }).code !== 'P2002') throw error;
      }
    }
    const matched = await this.matchSms(parsed.transactionId);
    return { ok: true, parsed: true, transactionId: parsed.transactionId, matched };
  }

  listPaymentSms() {
    return this.prisma.paymentSms.findMany({ orderBy: { createdAt: 'desc' }, take: 50 });
  }

  /** Approves the pending payment with this TrxID if a matching SMS has arrived. */
  private async matchSms(transactionId: string) {
    const sms = await this.prisma.paymentSms.findUnique({ where: { transactionId } });
    if (!sms || sms.matchedPaymentId || sms.amount == null) return false;
    const payment = await this.prisma.manualPaymentRequest.findFirst({
      where: { transactionId: { equals: transactionId, mode: 'insensitive' }, status: 'PENDING', resumeId: { not: null } },
    });
    if (!payment) return false;
    if (sms.provider && sms.provider !== payment.provider) return false;
    // Allow tiny rounding differences, never a smaller payment.
    if (sms.amount + 0.001 < payment.amount) return false;
    // The money must come from the number the customer entered; otherwise the admin decides.
    if (!sms.payerNumber || sms.payerNumber !== payment.senderNumber) return false;
    const claimed = await this.prisma.paymentSms.updateMany({ where: { id: sms.id, matchedPaymentId: null }, data: { matchedPaymentId: payment.id } });
    if (!claimed.count) return false;
    const approved = await this.finalize(payment.id, 'APPROVED', null, true);
    if (!approved) {
      await this.prisma.paymentSms.update({ where: { id: sms.id }, data: { matchedPaymentId: null } });
      return false;
    }
    return true;
  }

  /** Moves a pending payment to its final state once, then tells the user. */
  private async finalize(id: string, status: 'APPROVED' | 'REJECTED', rejectionNote: string | null, autoVerified: boolean) {
    const accessExpiresAt = new Date(Date.now() + appConfig.accessDays * 24 * 60 * 60 * 1000);
    const { count } = await this.prisma.manualPaymentRequest.updateMany({
      where: { id, status: 'PENDING' },
      data: {
        status,
        rejectionNote: status === 'REJECTED' ? rejectionNote : null,
        reviewedAt: new Date(),
        accessExpiresAt: status === 'APPROVED' ? accessExpiresAt : null,
        autoVerified,
      },
    });
    if (!count) return null;
    const payment = await this.prisma.manualPaymentRequest.findUniqueOrThrow({ where: { id }, include: { user: true, resume: { select: { title: true } } } });

    const title = payment.resume?.title || 'your CV';
    await this.notifications.create(payment.userId, status === 'APPROVED'
      ? {
          type: 'PAYMENT_APPROVED',
          title: 'Payment approved — your CV is unlocked',
          message: `"${title}" is ready to download until ${accessExpiresAt.toDateString()}.`,
          link: `/resume-builder/${payment.resumeId}`,
        }
      : {
          type: 'PAYMENT_REJECTED',
          title: 'Payment could not be verified',
          message: `TrxID ${payment.transactionId} for "${title}": ${rejectionNote}. Please check and submit again.`,
          link: `/checkout/${payment.resumeId}`,
        });
    if (status === 'APPROVED') {
      void this.mail.send(payment.user.email, 'Your CV is unlocked 🎉', 'Payment verified — your CV is ready', [
        `Hi ${payment.user.name.split(' ')[0]}, we verified your payment (TrxID ${payment.transactionId}).`,
        `"${title}" can now be downloaded as a watermark-free PDF as many times as you need until ${accessExpiresAt.toDateString()}.`,
      ], { label: 'Download my CV', url: `${appConfig.appUrl}/resume-builder/${payment.resumeId}` });
    } else {
      void this.mail.send(payment.user.email, 'We could not verify your payment', 'Payment could not be verified', [
        `Hi ${payment.user.name.split(' ')[0]}, we could not verify TrxID ${payment.transactionId} for "${title}".`,
        `Reason: ${rejectionNote}`,
        'Please check the details and submit again. If you believe this is a mistake, reply to this e-mail.',
      ], { label: 'Submit again', url: `${appConfig.appUrl}/checkout/${payment.resumeId}` });
    }
    const { user: _user, resume: _resume, ...rest } = payment;
    return rest;
  }
}
