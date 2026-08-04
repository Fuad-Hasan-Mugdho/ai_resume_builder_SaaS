import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTemplateDto, UpdateTemplateDto } from './dto.template';
import { UpdateUserDto } from './dto.user';
import { createHash, randomBytes } from 'crypto';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  analytics() {
    const last30Days = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    return Promise.all([
      this.prisma.user.count(),
      this.prisma.resume.count(),
      this.prisma.aIUsage.count(),
      this.prisma.coverLetter.count(),
      this.prisma.manualPaymentRequest.aggregate({ where: { status: 'APPROVED' }, _sum: { amount: true, exportCount: true }, _count: true }),
      this.prisma.manualPaymentRequest.count({ where: { status: 'PENDING' } }),
      this.prisma.user.count({ where: { createdAt: { gte: last30Days } } }),
      this.prisma.manualPaymentRequest.groupBy({ by: ['userId'], where: { status: 'APPROVED' } }),
    ]).then(([users, resumes, aiRequests, coverLetters, approvedPayments, pendingPayments, newUsers30Days, paidUsers]) => ({
      users,
      resumes,
      aiRequests,
      coverLetters,
      approvedPayments: approvedPayments._count,
      totalRevenue: approvedPayments._sum.amount || 0,
      resumeExports: approvedPayments._sum.exportCount || 0,
      pendingPayments,
      newUsers30Days,
      conversionRate: users ? Math.round((paidUsers.length / users) * 1000) / 10 : 0,
    }));
  }

  users() {
    return this.prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true, createdAt: true, _count: { select: { resumes: true, aiUsage: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  updateUser(id: string, dto: UpdateUserDto) {
    return this.prisma.user.update({
      where: { id },
      data: dto,
      select: { id: true, name: true, email: true, role: true },
    });
  }

  deleteUser(id: string) {
    return this.prisma.user.delete({ where: { id }, select: { id: true, email: true } });
  }

  async content() {
    const [resumes, coverLetters] = await Promise.all([
      this.prisma.resume.findMany({ take: 50, orderBy: { updatedAt: 'desc' }, select: { id: true, title: true, updatedAt: true, user: { select: { name: true, email: true } } } }),
      this.prisma.coverLetter.findMany({ take: 50, orderBy: { createdAt: 'desc' }, select: { id: true, content: true, createdAt: true, user: { select: { name: true, email: true } } } }),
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
    await this.prisma.passwordResetToken.deleteMany({ where: { userId: id, usedAt: null } });
    const token = randomBytes(32).toString('hex');
    await this.prisma.passwordResetToken.create({
      data: {
        userId: id,
        tokenHash: createHash('sha256').update(token).digest('hex'),
        expiresAt: new Date(Date.now() + 30 * 60 * 1000),
      },
    });
    return { email: user.email, token, expiresInMinutes: 30 };
  }

  templates() {
    return this.prisma.template.findMany({ orderBy: { createdAt: 'desc' } });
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
}
