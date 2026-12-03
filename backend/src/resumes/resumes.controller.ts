import { Body, Controller, Delete, Get, Param, Post, Put, Res, UseGuards } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Throttle } from '@nestjs/throttler';
import { Response } from 'express';
import { AuthUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { PdfService } from '../pdf/pdf.service';
import { CreateFromScratchDto, CreateResumeDto, UpdateResumeDto } from './dto/create-resume.dto';
import { normalizeResumeData } from './resume-normalize';
import { ResumesService } from './resumes.service';

@UseGuards(JwtAuthGuard)
@Controller('resumes')
export class ResumesController {
  constructor(private readonly service: ResumesService, private readonly pdf: PdfService, private readonly jwt: JwtService) {}

  @Get()
  list(@CurrentUser() user: AuthUser) {
    return this.service.list(user.id);
  }

  @Post('blank')
  createBlank(@CurrentUser() user: AuthUser, @Body() dto: CreateFromScratchDto) {
    return this.service.createBlank(user.id, dto);
  }

  @Post()
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateResumeDto) {
    return this.service.create(user.id, dto);
  }

  @Get(':id')
  get(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.service.get(user.id, id);
  }

  @Put(':id')
  @Throttle({ default: { limit: 90, ttl: 60000 } })
  update(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: UpdateResumeDto) {
    return this.service.update(user.id, id, dto);
  }

  @Post(':id/duplicate')
  duplicate(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.service.duplicate(user.id, id);
  }

  @Delete(':id')
  remove(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.service.remove(user.id, id);
  }

  /** Watermark-free, server-rendered PDF. Requires an approved payment for this resume. */
  @Get(':id/pdf')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  async downloadPdf(@CurrentUser() user: AuthUser, @Param('id') id: string, @Res() res: Response) {
    const payment = await this.service.requireActivePayment(user.id, id);
    const resume = await this.service.findOwned(user.id, id);
    const token = this.jwt.sign({ purpose: 'print', rid: id }, { expiresIn: '2m' });
    const pdf = await this.pdf.render(`/print/${encodeURIComponent(id)}?token=${encodeURIComponent(token)}`);
    await this.service.recordExport(payment.id);
    const data = normalizeResumeData(resume.resumeDataJson);
    const base = (data.personal.fullName || resume.title || 'Resume').replace(/[^\p{L}\p{M}\p{N} _-]/gu, '').trim().replace(/\s+/g, '_') || 'Resume';
    const filename = `${base}_CV.pdf`;
    // Legacy ASCII fallback for old clients; modern browsers use filename*.
    const asciiBase = base.replace(/[^\w-]/g, '').replace(/^_+|_+$/g, '');
    const asciiName = `${/[a-z0-9]/i.test(asciiBase) ? asciiBase : 'Resume'}_CV.pdf`;
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Length': String(pdf.length),
      'Content-Disposition': `attachment; filename="${asciiName}"; filename*=UTF-8''${encodeURIComponent(filename)}`,
      'Cache-Control': 'no-store',
    });
    res.end(pdf);
  }
}
