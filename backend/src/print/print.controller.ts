import { Controller, Get, Param, Query, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { SkipThrottle } from '@nestjs/throttler';
import { PrismaService } from '../prisma/prisma.service';
import { normalizeResumeData } from '../resumes/resume-normalize';

/**
 * Data source for the web app's /print/:id route, used only by the PDF renderer.
 * Access is granted by a short-lived signed print token, never by a session.
 */
@SkipThrottle()
@Controller('print')
export class PrintController {
  constructor(private jwt: JwtService, private prisma: PrismaService) {}

  @Get(':id')
  async data(@Param('id') id: string, @Query('token') token: string) {
    let payload: { purpose?: string; rid?: string };
    try {
      payload = this.jwt.verify(token || '');
    } catch {
      throw new UnauthorizedException('Print link expired');
    }
    if (payload.purpose !== 'print' || payload.rid !== id) throw new UnauthorizedException('Invalid print link');
    const resume = await this.prisma.resume.findUnique({ where: { id }, select: { id: true, title: true, resumeDataJson: true } });
    if (!resume) throw new UnauthorizedException('Invalid print link');
    return { id: resume.id, title: resume.title, data: normalizeResumeData(resume.resumeDataJson) };
  }
}
