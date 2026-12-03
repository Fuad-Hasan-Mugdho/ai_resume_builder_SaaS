import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';

export const DEFAULT_TEMPLATES = [
  { name: 'Classic', thumbnail: '/templates/classic.svg', htmlStructure: 'classic', isPremium: false },
  { name: 'Modern', thumbnail: '/templates/modern.svg', htmlStructure: 'modern', isPremium: false },
  { name: 'Executive', thumbnail: '/templates/executive.svg', htmlStructure: 'executive', isPremium: false },
  { name: 'Minimal', thumbnail: '/templates/minimal.svg', htmlStructure: 'minimal', isPremium: false },
  { name: 'Creative', thumbnail: '/templates/creative.svg', htmlStructure: 'creative', isPremium: false },
  { name: 'Compact', thumbnail: '/templates/compact.svg', htmlStructure: 'compact', isPremium: false },
];

@Injectable()
export class AdminBootstrapService implements OnModuleInit {
  private readonly logger = new Logger(AdminBootstrapService.name);

  constructor(private prisma: PrismaService) {}

  async onModuleInit() {
    await this.ensureAdmin();
    await this.ensureTemplates();
  }

  private async ensureAdmin() {
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;
    if (!email || !password) return;
    if (process.env.NODE_ENV === 'production' && password.length < 12) {
      this.logger.warn('ADMIN_PASSWORD is shorter than 12 characters - skipping admin bootstrap.');
      return;
    }
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      if (existing.role !== 'ADMIN') await this.prisma.user.update({ where: { id: existing.id }, data: { role: 'ADMIN' } });
      return;
    }
    await this.prisma.user.create({
      data: { email, name: 'ResumeAI Admin', password: await bcrypt.hash(password, 12), role: 'ADMIN', emailVerifiedAt: new Date() },
    });
    this.logger.log(`Created administrator ${email}`);
  }

  private async ensureTemplates() {
    const existing = await this.prisma.template.findMany({ select: { htmlStructure: true } });
    const known = new Set(existing.map((template) => template.htmlStructure));
    const missing = DEFAULT_TEMPLATES.filter((template) => !known.has(template.htmlStructure));
    if (missing.length) await this.prisma.template.createMany({ data: missing });
  }
}
