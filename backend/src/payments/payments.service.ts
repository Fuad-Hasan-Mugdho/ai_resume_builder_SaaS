import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { appConfig } from '../config/app-config';
import { MailService } from '../mail/mail.service';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';
import { ManualPaymentDto, ReviewManualPaymentDto } from './dto.payment.dto';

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
    const payment = await this.prisma.manualPaymentRequest.findUnique({ where: { id }, include: { user: true, resume: { select: { title: true } } } });
    if (!payment) throw new NotFoundException('Payment request not found');
    if (payment.status !== 'PENDING') throw new BadRequestException('This payment has already been reviewed');
    if (!payment.resumeId) throw new BadRequestException('This legacy payment is not linked to a resume');
    if (dto.status === 'REJECTED' && !dto.rejectionNote?.trim()) throw new BadRequestException('Add a short reason so the user knows what to fix');

    const accessExpiresAt = new Date(Date.now() + appConfig.accessDays * 24 * 60 * 60 * 1000);
    const reviewed = await this.prisma.manualPaymentRequest.update({
      where: { id },
      data: {
        status: dto.status,
        rejectionNote: dto.status === 'REJECTED' ? dto.rejectionNote?.trim() : null,
        reviewedAt: new Date(),
        accessExpiresAt: dto.status === 'APPROVED' ? accessExpiresAt : null,
      },
    });

    const title = payment.resume?.title || 'your CV';
    await this.notifications.create(payment.userId, dto.status === 'APPROVED'
      ? {
          type: 'PAYMENT_APPROVED',
          title: 'Payment approved — your CV is unlocked',
          message: `"${title}" is ready to download until ${accessExpiresAt.toDateString()}.`,
          link: `/resume-builder/${payment.resumeId}`,
        }
      : {
          type: 'PAYMENT_REJECTED',
          title: 'Payment could not be verified',
          message: `TrxID ${payment.transactionId} for "${title}": ${dto.rejectionNote?.trim()}. Please check and submit again.`,
          link: `/checkout/${payment.resumeId}`,
        });
    if (dto.status === 'APPROVED') {
      void this.mail.send(payment.user.email, 'Your CV is unlocked 🎉', 'Payment verified — your CV is ready', [
        `Hi ${payment.user.name.split(' ')[0]}, we verified your payment (TrxID ${payment.transactionId}).`,
        `"${title}" can now be downloaded as a watermark-free PDF as many times as you need until ${accessExpiresAt.toDateString()}.`,
      ], { label: 'Download my CV', url: `${appConfig.appUrl}/resume-builder/${payment.resumeId}` });
    } else {
      void this.mail.send(payment.user.email, 'We could not verify your payment', 'Payment could not be verified', [
        `Hi ${payment.user.name.split(' ')[0]}, we could not verify TrxID ${payment.transactionId} for "${title}".`,
        `Reason: ${dto.rejectionNote}`,
        'Please check the details and submit again. If you believe this is a mistake, reply to this e-mail.',
      ], { label: 'Submit again', url: `${appConfig.appUrl}/checkout/${payment.resumeId}` });
    }
    return reviewed;
  }
}
