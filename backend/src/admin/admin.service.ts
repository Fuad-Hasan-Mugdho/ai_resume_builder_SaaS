import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { createHash, randomBytes } from 'crypto';
import { appConfig } from '../config/app-config';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTemplateDto, UpdateTemplateDto } from './dto.template';
import { UpdateUserDto } from './dto.user';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async analytics() {
    const day = 24 * 60 * 60 * 1000;
    const since = new Date(Date.now() - 29 * day);
    since.setHours(0, 0, 0, 0);
    const [users, resumes, aiRequests, coverLetters, approved, pendingPayments, newUsers30Days, paidUsers, recentUsers, recentPayments, featureUsage] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.resume.count(),
      this.prisma.aIUsage.count(),
      this.prisma.coverLetter.count(),
      this.prisma.manualPaymentRequest.aggregate({ where: { status: 'APPROVED' }, _sum: { amount: true, exportCount: true }, _count: true }),
      this.prisma.manualPaymentRequest.count({ where: { status: 'PENDING' } }),
      this.prisma.user.count({ where: { createdAt: { gte: since } } }),
      this.prisma.manualPaymentRequest.groupBy({ by: ['userId'], where: { status: 'APPROVED' } }),
      this.prisma.user.findMany({ where: { createdAt: { gte: since } }, select: { createdAt: true } }),
      this.prisma.manualPaymentRequest.findMany({ where: { status: 'APPROVED', reviewedAt: { gte: since } }, select: { reviewedAt: true, amount: true } }),
      this.prisma.aIUsage.groupBy({ by: ['featureUsed'], _count: true, orderBy: { _count: { featureUsed: 'desc' } } }),
    ]);

    const daily = Array.from({ length: 30 }, (_, index) => {
      const date = new Date(since.getTime() + index * day);
      return { date: date.toISOString().slice(0, 10), signups: 0, revenue: 0 };
    });
    const bucket = (value: Date) => daily[Math.floor((value.getTime() - since.getTime()) / day)];
    recentUsers.forEach((user) => { const slot = bucket(user.createdAt); if (slot) slot.signups += 1; });
    recentPayments.forEach((payment) => { const slot = payment.reviewedAt && bucket(payment.reviewedAt); if (slot) slot.revenue += payment.amount; });

    return {
      users,
      resumes,
      aiRequests,
      coverLetters,
      approvedPayments: approved._count,
      totalRevenue: approved._sum.amount || 0,
      resumeExports: approved._sum.exportCount || 0,
      pendingPayments,
      newUsers30Days,
      conversionRate: users ? Math.round((paidUsers.length / users) * 1000) / 10 : 0,
      price: appConfig.price,
      daily,
      featureUsage: featureUsage.map((item) => ({ feature: item.featureUsed, count: item._count })),
    };
  }

  users(q?: string) {
    const search = q?.trim();
    return this.prisma.user.findMany({
      where: search ? { OR: [{ email: { contains: search, mode: 'insensitive' } }, { name: { contains: search, mode: 'insensitive' } }] } : undefined,
      select: { id: true, name: true, email: true, role: true, createdAt: true, lastLoginAt: true, emailVerifiedAt: true, _count: { select: { resumes: true, aiUsage: true, paymentRequests: true } } },
      orderBy: { createdAt: 'desc' },
      take: 500,
    });
  }

  async updateUser(actorId: string, id: string, dto: UpdateUserDto) {
    if (dto.role && actorId === id) throw new BadRequestException('You cannot change your own role');
    if (dto.role === 'USER') await this.assertNotLastAdmin(id);
    return this.prisma.user.update({ where: { id }, data: dto, select: { id: true, name: true, email: true, role: true } });
  }

  async deleteUser(actorId: string, id: string) {
    if (actorId === id) throw new BadRequestException('You cannot delete your own account from the admin console');
    await this.assertNotLastAdmin(id);
    return this.prisma.user.delete({ where: { id }, select: { id: true, email: true } });
  }

  async content() {
    const [resumes, coverLetters] = await Promise.all([
      this.prisma.resume.findMany({ take: 100, orderBy: { updatedAt: 'desc' }, select: { id: true, title: true, updatedAt: true, atsScore: true, user: { select: { name: true, email: true } } } }),
      this.prisma.coverLetter.findMany({ take: 100, orderBy: { createdAt: 'desc' }, select: { id: true, title: true, content: true, createdAt: true, user: { select: { name: true, email: true } } } }),
    ]);
    return { resumes, coverLetters: coverLetters.map((item) => ({ ...item, content: item.content.slice(0, 300) })) };
  }

  deleteResume(id: string) {
    return this.prisma.resume.delete({ where: { id }, select: { id: true, title: true } });
  }

  deleteCoverLetter(id: string) {
    return this.prisma.coverLetter.delete({ where: { id }, select: { id: true } });
  }

  async createPasswordResetToken(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id }, select: { email: true } });
    if (!user) throw new NotFoundException('User not found');
    await this.prisma.passwordResetToken.deleteMany({ where: { userId: id, purpose: 'RESET', usedAt: null } });
    const token = randomBytes(32).toString('hex');
    await this.prisma.passwordResetToken.create({
      data: { userId: id, purpose: 'RESET', tokenHash: createHash('sha256').update(token).digest('hex'), expiresAt: new Date(Date.now() + 60 * 60 * 1000) },
    });
    return { email: user.email, resetUrl: `${appConfig.appUrl}/auth/reset-password?token=${token}`, expiresInMinutes: 60 };
  }

  templates() {
    return this.prisma.template.findMany({ orderBy: { createdAt: 'asc' } });
  }

  createTemplate(dto: CreateTemplateDto) {
    return this.prisma.template.create({ data: dto });
  }

  updateTemplate(id: string, dto: UpdateTemplateDto) {
    return this.prisma.template.update({ where: { id }, data: dto });
  }

  deleteTemplate(id: string) {
    return this.prisma.template.delete({ where: { id } });
  }

  private async assertNotLastAdmin(id: string) {
    const target = await this.prisma.user.findUnique({ where: { id }, select: { role: true } });
    if (!target) throw new NotFoundException('User not found');
    if (target.role === 'ADMIN' && (await this.prisma.user.count({ where: { role: 'ADMIN' } })) <= 1) {
      throw new BadRequestException('At least one administrator is required');
    }
  }
}
