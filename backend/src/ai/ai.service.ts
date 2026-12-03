import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ResumeData } from '../resumes/resume-data';
import { normalizeResumeData } from '../resumes/resume-normalize';
import * as engine from './engine';
import { AtsDto, ChatDto, CoverLetterDto, EnhanceBulletDto, EnhanceBulletsDto, GrammarDto, SkillsDto, SummaryDto } from './dto/ai.dto';

/**
 * ResumeAI writing assistant. All generation runs in-process through the
 * deterministic engine in ./engine (no third-party AI API, no per-request cost).
 */
@Injectable()
export class AiService {
  constructor(private prisma: PrismaService) {}

  async summary(userId: string, dto: SummaryDto) {
    const resume = await this.resolveResume(userId, dto);
    await this.track(userId, 'summary');
    return { summaries: engine.generateSummaries({ resume, jobRole: dto.jobRole, tone: dto.tone, language: dto.language || resume?.language || 'en', seed: dto.seed }) };
  }

  async enhanceBullet(userId: string, dto: EnhanceBulletDto) {
    await this.track(userId, 'enhance-bullet');
    return engine.enhanceBullet({ text: dto.text, jobRole: dto.jobRole, language: dto.language || 'en', seed: dto.seed });
  }

  async enhanceBullets(userId: string, dto: EnhanceBulletsDto) {
    await this.track(userId, 'enhance-bullets');
    return { bullets: engine.enhanceBullets({ bullets: dto.bullets, jobRole: dto.jobRole, language: dto.language || 'en' }) };
  }

  async grammar(userId: string, dto: GrammarDto) {
    await this.track(userId, 'grammar');
    return engine.fixGrammar({ text: dto.text, language: dto.language || 'en' });
  }

  async skills(userId: string, dto: SkillsDto) {
    const resume = await this.resolveResume(userId, dto);
    await this.track(userId, 'skills');
    return engine.recommendSkills({ jobRole: dto.jobRole, currentSkills: dto.currentSkills, jobDescription: dto.jobDescription, resume });
  }

  async ats(userId: string, dto: AtsDto) {
    const resume = await this.resolveResume(userId, dto);
    if (!resume) throw new NotFoundException('Choose a resume to analyse');
    await this.track(userId, 'ats');
    const report = engine.analyzeAts({ resume, jobDescription: dto.jobDescription });
    if (dto.resumeId) await this.prisma.resume.update({ where: { id: dto.resumeId }, data: { atsScore: report.overallScore } });
    return report;
  }

  async coverLetter(userId: string, dto: CoverLetterDto) {
    const resume = await this.resolveResume(userId, dto);
    if (!resume) throw new NotFoundException('Choose a resume to base the letter on');
    await this.track(userId, 'cover-letter');
    const language = dto.language || resume.language || 'en';
    const content = engine.generateCoverLetter({
      resume, jobDescription: dto.jobDescription, jobTitle: dto.jobTitle, companyName: dto.companyName,
      hiringManager: dto.hiringManager, tone: dto.tone, language, seed: dto.seed,
    });
    if (dto.save === false) return { content };
    const title = [dto.jobTitle, dto.companyName].filter(Boolean).join(' · ') || `Cover letter · ${new Date().toLocaleDateString('en-GB')}`;
    const saved = await this.prisma.coverLetter.create({
      data: { userId, resumeId: dto.resumeId, title: title.slice(0, 120), jobTitle: dto.jobTitle, companyName: dto.companyName, tone: dto.tone, language, content },
    });
    return { content, id: saved.id, title: saved.title };
  }

  async chat(userId: string, dto: ChatDto) {
    const resume = await this.resolveResume(userId, dto);
    await this.track(userId, 'chat');
    return engine.chatReply({ message: dto.message, context: dto.context, resume, language: dto.language });
  }

  private async resolveResume(userId: string, dto: { resumeId?: string; resume?: Record<string, unknown> }): Promise<ResumeData | undefined> {
    if (dto.resumeId) {
      const stored = await this.prisma.resume.findFirst({ where: { id: dto.resumeId, userId }, select: { resumeDataJson: true } });
      if (!stored) throw new NotFoundException('Resume not found');
      return normalizeResumeData(dto.resume ?? stored.resumeDataJson);
    }
    return dto.resume ? normalizeResumeData(dto.resume) : undefined;
  }

  private async track(userId: string, featureUsed: string) {
    await this.prisma.aIUsage.create({ data: { userId, featureUsed, tokensUsed: 0 } });
  }
}
