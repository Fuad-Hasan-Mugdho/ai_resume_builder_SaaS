import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateFromScratchDto, CreateResumeDto, UpdateResumeDto } from './dto/create-resume.dto';
import { emptyResumeData, normalizeResumeData } from './resume-normalize';

const MAX_RESUMES_PER_USER = 50;

@Injectable()
export class ResumesService {
  constructor(private prisma: PrismaService) {}

  async list(userId: string) {
    const [resumes, payments] = await Promise.all([
      this.prisma.resume.findMany({ where: { userId }, orderBy: { updatedAt: 'desc' } }),
      this.prisma.manualPaymentRequest.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } }),
    ]);
    return resumes.map((resume) => ({
      ...resume,
      resumeDataJson: normalizeResumeData(resume.resumeDataJson),
      access: this.accessFrom(payments.filter((payment) => payment.resumeId === resume.id)),
    }));
  }

  async get(userId: string, id: string) {
    const resume = await this.findOwned(userId, id);
    const payments = await this.prisma.manualPaymentRequest.findMany({ where: { resumeId: id, userId }, orderBy: { createdAt: 'desc' } });
    return { ...resume, resumeDataJson: normalizeResumeData(resume.resumeDataJson), access: this.accessFrom(payments) };
  }

  async createBlank(userId: string, dto: CreateFromScratchDto) {
    await this.assertQuota(userId);
    const data = emptyResumeData(dto.language || 'en', (dto.templateId as never) || 'modern');
    return this.prisma.resume.create({
      data: { userId, title: dto.title?.trim() || 'Untitled resume', templateId: data.design.template, resumeDataJson: data as unknown as Prisma.InputJsonObject },
    });
  }

  async create(userId: string, dto: CreateResumeDto) {
    await this.assertQuota(userId);
    const data = normalizeResumeData(dto.resumeDataJson);
    return this.prisma.resume.create({
      data: { userId, title: dto.title, templateId: data.design.template, resumeDataJson: data as unknown as Prisma.InputJsonObject },
    });
  }

  async update(userId: string, id: string, dto: UpdateResumeDto) {
    await this.findOwned(userId, id);
    const data: Prisma.ResumeUpdateInput = {};
    if (dto.title !== undefined) data.title = dto.title;
    if (dto.resumeDataJson !== undefined) {
      const normalized = normalizeResumeData(dto.resumeDataJson);
      if (JSON.stringify(normalized).length > 1_500_000) throw new BadRequestException('Resume is too large. Use a smaller profile photo.');
      data.resumeDataJson = normalized as unknown as Prisma.InputJsonObject;
      data.templateId = normalized.design.template;
    }
    const updated = await this.prisma.resume.update({ where: { id }, data, select: { id: true, title: true, updatedAt: true, templateId: true } });
    return updated;
  }

  async duplicate(userId: string, id: string) {
    await this.assertQuota(userId);
    const source = await this.findOwned(userId, id);
    return this.prisma.resume.create({
      data: { userId, title: `${source.title} (copy)`.slice(0, 120), templateId: source.templateId, resumeDataJson: source.resumeDataJson as Prisma.InputJsonValue },
    });
  }

  async remove(userId: string, id: string) {
    await this.findOwned(userId, id);
    await this.prisma.resume.delete({ where: { id } });
    return { message: 'Deleted' };
  }

  /** Returns the approved, unexpired payment that unlocks downloads for this resume. */
  async requireActivePayment(userId: string, resumeId: string) {
    await this.findOwned(userId, resumeId);
    const payment = await this.prisma.manualPaymentRequest.findFirst({
      where: { userId, resumeId, status: 'APPROVED', accessExpiresAt: { gt: new Date() } },
      orderBy: { reviewedAt: 'desc' },
    });
    if (!payment) throw new ForbiddenException('Unlock this CV to download the PDF');
    return payment;
  }

  async recordExport(paymentId: string) {
    await this.prisma.manualPaymentRequest.update({ where: { id: paymentId }, data: { exportUsedAt: new Date(), exportCount: { increment: 1 } } });
  }

  async findOwned(userId: string, id: string) {
    const resume = await this.prisma.resume.findFirst({ where: { id, userId } });
    if (!resume) throw new NotFoundException('Resume not found');
    return resume;
  }

  private async assertQuota(userId: string) {
    if ((await this.prisma.resume.count({ where: { userId } })) >= MAX_RESUMES_PER_USER) {
      throw new BadRequestException(`You can keep up to ${MAX_RESUMES_PER_USER} resumes. Delete an old one to create a new resume.`);
    }
  }

  private accessFrom(payments: Array<{ id: string; status: string; accessExpiresAt: Date | null; transactionId: string; rejectionNote: string | null; createdAt: Date; exportCount: number }>) {
    const now = new Date();
    const active = payments.find((payment) => payment.status === 'APPROVED' && payment.accessExpiresAt && payment.accessExpiresAt > now);
    const latest = payments[0];
    const status = active ? 'ACTIVE' : !latest ? 'LOCKED' : latest.status === 'PENDING' ? 'PENDING' : latest.status === 'REJECTED' ? 'REJECTED' : 'EXPIRED';
    return {
      status,
      expiresAt: active?.accessExpiresAt ?? null,
      transactionId: (active || latest)?.transactionId ?? null,
      rejectionNote: status === 'REJECTED' ? latest?.rejectionNote ?? null : null,
      downloads: active?.exportCount ?? 0,
    };
  }
}
