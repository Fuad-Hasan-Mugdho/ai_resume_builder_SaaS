import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ManualPaymentDto, ReviewManualPaymentDto } from './dto.payment.dto';

@Injectable()
export class PaymentsService {
  constructor(private prisma: PrismaService) {}

  async submitManualPayment(userId: string, dto: ManualPaymentDto) {
    const resume = await this.prisma.resume.findFirst({ where: { id: dto.resumeId, userId } });
    if (!resume) throw new NotFoundException('Resume not found');
    const transactionId = dto.transactionId.trim().toUpperCase();
    const existing = await this.prisma.manualPaymentRequest.findFirst({ where: { transactionId: { equals: transactionId, mode: 'insensitive' } } });
    if (existing) throw new BadRequestException('This transaction ID has already been submitted');
    const openPayment = await this.prisma.manualPaymentRequest.findFirst({
      where: {
        resumeId: dto.resumeId,
        OR: [
          { status: 'PENDING' },
          { status: 'APPROVED', accessExpiresAt: { gt: new Date() } },
        ],
      },
    });
    if (openPayment) throw new BadRequestException('This resume already has a pending or active payment');
    return this.prisma.manualPaymentRequest.create({
      data: { userId, resumeId: dto.resumeId, provider: dto.provider, senderNumber: dto.senderNumber.trim(), transactionId, amount: 20 },
    });
  }

  manualPaymentStatus(userId: string) {
    return this.prisma.manualPaymentRequest.findMany({
      where: { userId },
      include: { resume: { select: { id: true, title: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  listManualPayments() {
    return this.prisma.manualPaymentRequest.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
        resume: { select: { id: true, title: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async reviewManualPayment(id: string, dto: ReviewManualPaymentDto) {
    const payment = await this.prisma.manualPaymentRequest.findUnique({ where: { id } });
    if (!payment) throw new NotFoundException('Payment request not found');
    if (payment.status !== 'PENDING') throw new BadRequestException('Payment request has already been reviewed');

    if (!payment.resumeId) throw new BadRequestException('This legacy payment is not linked to a resume');
    const accessExpiresAt = new Date();
    accessExpiresAt.setDate(accessExpiresAt.getDate() + 7);
    return this.prisma.$transaction(async (tx) => {
      const reviewed = await tx.manualPaymentRequest.update({
        where: { id },
        data: {
          status: dto.status,
          rejectionNote: dto.status === 'REJECTED' ? dto.rejectionNote : null,
          reviewedAt: new Date(),
          accessExpiresAt: dto.status === 'APPROVED' ? accessExpiresAt : null,
        },
      });
      return reviewed;
    });
  }
}
