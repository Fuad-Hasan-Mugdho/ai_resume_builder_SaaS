import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async get(userId: string) {
    const [totalResumes, avgAts, coverLetters, aiUsage, pendingPayments, activeDownloads] = await Promise.all([
      this.prisma.resume.count({ where: { userId } }),
      this.prisma.resume.aggregate({ where: { userId, atsScore: { not: null } }, _avg: { atsScore: true } }),
      this.prisma.coverLetter.count({ where: { userId } }),
      this.prisma.aIUsage.count({ where: { userId } }),
      this.prisma.manualPaymentRequest.count({ where: { userId, status: 'PENDING' } }),
      this.prisma.manualPaymentRequest.count({ where: { userId, status: 'APPROVED', accessExpiresAt: { gt: new Date() } } }),
    ]);
    return {
      totalResumes,
      atsScoreAverage: avgAts._avg.atsScore ? Math.round(avgAts._avg.atsScore) : null,
      coverLetters,
      aiUsage,
      pendingPayments,
      activeDownloads,
    };
  }
}
