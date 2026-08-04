import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  ChatAssistantDto,
  CoverLetterDto,
  EnhanceBulletDto,
  GenerateSummaryDto,
  OptimizeResumeDto,
  RecommendSkillsDto,
} from './dto/ai.dto';

@Injectable()
export class AiService {
  constructor(private prisma: PrismaService) {}

  async generateSummary(userId: string, dto: GenerateSummaryDto) {
    await this.recordUsage(userId, 'generate-summary', `${dto.jobRole} ${dto.years} ${dto.skills}`);
    const skills = this.list(dto.skills).slice(0, 6);
    const experience = Number.parseFloat(dto.years);
    const experienceText = Number.isFinite(experience) && experience > 0
      ? `${dto.years} years of experience`
      : 'hands-on experience';
    const summary = dto.language === 'bn'
      ? `${dto.jobRole} হিসেবে ${dto.years || 'কয়েক'} বছরের বাস্তব অভিজ্ঞতাসম্পন্ন ফলাফলমুখী পেশাজীবী। ${skills.join(', ') || 'প্রাসঙ্গিক দক্ষতা'}-এ দক্ষ এবং দলগত সহযোগিতা, নির্ভরযোগ্য কাজ ও ধারাবাহিক উন্নয়নে প্রতিশ্রুতিবদ্ধ।`
      : `Results-driven ${dto.jobRole} with ${experienceText} and strengths in ${this.joinNatural(skills)}. Skilled at turning requirements into reliable outcomes, collaborating with cross-functional teams, and continuously improving quality and delivery.`;
    return {
      summary,
      provider: 'resumeai-local',
    };
  }

  async optimizeResume(userId: string, dto: OptimizeResumeDto) {
    await this.recordUsage(userId, 'optimize-resume', dto.resumeText + dto.jobDescription);
    const analysis = this.localAtsAnalysis(dto.resumeText, dto.jobDescription);
    return {
      analysis: {
        keywordMatch: analysis.breakdown.keywordMatch,
        missingSkills: analysis.missingKeywords,
        suggestions: analysis.suggestions,
        improvedBullets: this.extractBullets(dto.resumeText).slice(0, 5).map((bullet) => this.rewriteBullet(bullet)),
      },
      provider: 'resumeai-local',
    };
  }

  async atsCheck(userId: string, dto: OptimizeResumeDto) {
    await this.recordUsage(userId, 'ats-check', dto.resumeText + dto.jobDescription);
    const scoreReport = this.localAtsAnalysis(dto.resumeText, dto.jobDescription);
    if (dto.resumeId) {
      const resume = await this.prisma.resume.findFirst({ where: { id: dto.resumeId, userId } });
      if (!resume) throw new NotFoundException('Resume not found');
      await this.prisma.resume.update({ where: { id: dto.resumeId }, data: { atsScore: scoreReport.overallScore } });
    }
    return { scoreReport, provider: 'resumeai-local' };
  }

  async generateCoverLetter(userId: string, dto: CoverLetterDto) {
    await this.recordUsage(userId, 'cover-letter', dto.resumeText + dto.jobDescription);
    if (dto.resumeId) {
      const resume = await this.prisma.resume.findFirst({ where: { id: dto.resumeId, userId } });
      if (!resume) throw new NotFoundException('Resume not found');
    }
    const tone = dto.tone || 'Professional';
    const keywords = this.extractKeywords(dto.jobDescription).slice(0, 6);
    const strengths = this.extractKeywords(dto.resumeText).filter((word) => keywords.includes(word)).slice(0, 4);
    const content = dto.language === 'bn'
      ? `প্রিয় নিয়োগ ব্যবস্থাপক,\n\nআমি এই পদের জন্য আবেদন করতে আগ্রহী। আমার অভিজ্ঞতা ও প্রাসঙ্গিক দক্ষতা পদের প্রয়োজনীয়তার সঙ্গে সামঞ্জস্যপূর্ণ। নির্ভরযোগ্য কাজ, দ্রুত শেখা এবং পরিমাপযোগ্য ফলাফল অর্জনের মানসিকতা নিয়ে আমি আপনার দলে অবদান রাখতে চাই।\n\nআমার আবেদন বিবেচনা করার জন্য ধন্যবাদ। সাক্ষাৎকারে আমার অভিজ্ঞতা নিয়ে বিস্তারিত আলোচনা করার সুযোগ পেলে আনন্দিত হব।\n\nবিনীত,\nপ্রার্থী`
      : `Dear Hiring Manager,\n\nI am excited to apply for this opportunity. My background in ${this.joinNatural(strengths.length ? strengths : keywords.slice(0, 3))} aligns with the role's priorities, and I bring a practical focus on dependable delivery and measurable results.\n\nThroughout my experience, I have developed the ability to learn quickly, collaborate effectively, and turn complex requirements into clear outcomes. I am particularly interested in contributing to work involving ${this.joinNatural(keywords.slice(0, 4))}.\n\nI would welcome the opportunity to discuss how my experience can support your team. Thank you for your time and consideration.\n\nSincerely,\nCandidate`;
    await this.prisma.coverLetter.create({ data: { userId, resumeId: dto.resumeId, content } });
    return { coverLetter: content, tone, provider: 'resumeai-local' };
  }

  async chatAssistant(userId: string, dto: ChatAssistantDto) {
    await this.recordUsage(userId, 'chat-assistant', dto.message + (dto.context || ''));
    const topic = dto.message.trim();
    return {
      reply: `For “${topic}”, start with the target role and its top requirements. Put your strongest matching achievement near the top, use action verbs, include numbers where truthful, and reuse relevant job-description keywords naturally. Keep every bullet focused on action, scope, and result.`,
      provider: 'resumeai-local',
    };
  }

  async enhanceBullet(userId: string, dto: EnhanceBulletDto) {
    await this.recordUsage(userId, 'enhance-bullet', dto.bullet + (dto.jobRole || ''));
    return { bullet: this.rewriteBullet(dto.bullet), provider: 'resumeai-local' };
  }

  async recommendSkills(userId: string, dto: RecommendSkillsDto) {
    await this.recordUsage(userId, 'recommend-skills', dto.jobRole + (dto.currentSkills || ''));
    const role = dto.jobRole.toLowerCase();
    const catalog: Array<[string[], string[]]> = [
      [['frontend', 'react', 'web'], ['JavaScript', 'TypeScript', 'React', 'Next.js', 'HTML', 'CSS', 'Accessibility', 'Git']],
      [['backend', 'node', 'api'], ['Node.js', 'TypeScript', 'REST APIs', 'PostgreSQL', 'Docker', 'Testing', 'Git', 'System Design']],
      [['data', 'analyst'], ['SQL', 'Excel', 'Python', 'Data Visualization', 'Statistics', 'Power BI', 'Communication']],
      [['designer', 'ui', 'ux'], ['Figma', 'Wireframing', 'Prototyping', 'User Research', 'Design Systems', 'Accessibility']],
      [['marketing'], ['Content Strategy', 'SEO', 'Analytics', 'Campaign Management', 'Copywriting', 'Communication']],
    ];
    const recommended = catalog.find(([signals]) => signals.some((signal) => role.includes(signal)))?.[1]
      || ['Communication', 'Problem Solving', 'Teamwork', 'Time Management', 'Adaptability', 'Digital Literacy'];
    const current = new Set(this.list(dto.currentSkills || '').map((skill) => skill.toLowerCase()));
    return { skills: recommended.filter((skill) => !current.has(skill.toLowerCase())), provider: 'resumeai-local' };
  }

  private async recordUsage(userId: string, featureUsed: string, input: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    await this.prisma.aIUsage.create({
      data: { userId, featureUsed, tokensUsed: Math.max(1, Math.ceil(input.length / 4)) },
    });
  }

  private localAtsAnalysis(resumeText: string, jobDescription: string) {
    const resume = resumeText.toLowerCase();
    const keywords = this.extractKeywords(jobDescription);
    const matchedKeywords = keywords.filter((keyword) => resume.includes(keyword));
    const missingKeywords = keywords.filter((keyword) => !resume.includes(keyword)).slice(0, 15);
    const keywordMatch = keywords.length ? Math.round((matchedKeywords.length / keywords.length) * 100) : 0;
    const sectionSignals = ['experience', 'education', 'skills', 'summary', 'project'];
    const sectionCompleteness = Math.round((sectionSignals.filter((section) => resume.includes(section)).length / sectionSignals.length) * 100);
    const wordCount = resumeText.trim().split(/\s+/).filter(Boolean).length;
    const resumeLength = wordCount >= 250 && wordCount <= 900 ? 100 : wordCount >= 120 && wordCount <= 1200 ? 70 : 40;
    const lines = resumeText.split(/\n/).map((line) => line.trim()).filter(Boolean);
    const longLines = lines.filter((line) => line.split(/\s+/).length > 35).length;
    const readability = Math.max(35, Math.min(100, 90 - longLines * 8));
    const formattingQuality = resumeText.length ? Math.min(100, 55 + lines.length * 2) : 0;
    const skillMatch = keywordMatch;
    const experienceRelevance = Math.round(keywordMatch * 0.7 + sectionCompleteness * 0.3);
    const overallScore = Math.round(keywordMatch * 0.35 + sectionCompleteness * 0.15 + resumeLength * 0.1 + readability * 0.1 + skillMatch * 0.15 + experienceRelevance * 0.1 + formattingQuality * 0.05);
    return {
      overallScore,
      breakdown: { keywordMatch, formattingQuality, readability, experienceRelevance, skillMatch, resumeLength, sectionCompleteness },
      matchedKeywords: matchedKeywords.slice(0, 20),
      missingKeywords,
      suggestions: [
        missingKeywords.length ? `Add relevant keywords naturally: ${missingKeywords.slice(0, 6).join(', ')}.` : 'Keyword coverage is strong.',
        sectionCompleteness < 100 ? 'Use clearly labelled summary, experience, education, skills, and projects sections.' : 'Core sections are complete.',
        resumeLength < 100 ? 'Keep the resume between roughly 250 and 900 words.' : 'Resume length is ATS-friendly.',
        'Start experience bullets with action verbs and add truthful numbers or outcomes.',
      ],
      wordCount,
    };
  }

  private rewriteBullet(value: string) {
    const cleaned = value.trim().replace(/^[-•*]\s*/, '').replace(/[.]$/, '');
    if (!cleaned) return 'Delivered a measurable outcome by applying relevant skills and collaborating with key stakeholders.';
    const actionVerbs = /^(built|created|developed|designed|improved|increased|reduced|led|managed|implemented|delivered|optimized|automated|launched)/i;
    const sentence = actionVerbs.test(cleaned) ? cleaned : `Delivered ${cleaned.charAt(0).toLowerCase()}${cleaned.slice(1)}`;
    return `${sentence}, improving quality, efficiency, or business impact.`;
  }

  private extractBullets(text: string) {
    return text.split(/\n/).map((line) => line.trim()).filter((line) => /^[-•*]/.test(line) || line.split(/\s+/).length >= 6);
  }

  private extractKeywords(text: string) {
    const stopWords = new Set(['and', 'the', 'with', 'for', 'that', 'this', 'from', 'your', 'you', 'our', 'are', 'will', 'have', 'has', 'but', 'not', 'all', 'job', 'role', 'work', 'years', 'এবং', 'এই', 'একটি', 'জন্য', 'সাথে', 'কাজ', 'হবে', 'করা']);
    return [...new Set(text.toLowerCase().match(/[\p{L}][\p{L}\p{N}+#.\-]{2,}/gu) || [])]
      .filter((word) => !stopWords.has(word)).slice(0, 60);
  }

  private list(value: string) {
    return value.split(/[,;|]/).map((item) => item.trim()).filter(Boolean);
  }

  private joinNatural(items: string[]) {
    if (!items.length) return 'relevant professional skills';
    if (items.length === 1) return items[0];
    return `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;
  }
}
