import { Body, Controller, Delete, Get, Param, Put, UseGuards } from '@nestjs/common';
import { Transform } from 'class-transformer';
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { AuthUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { PrismaService } from '../prisma/prisma.service';
import { Injectable, Module, NotFoundException } from '@nestjs/common';

class UpdateCoverLetterDto {
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  title?: string;

  @IsOptional()
  @IsString()
  @MaxLength(12000)
  content?: string;
}

@Injectable()
export class CoverLettersService {
  constructor(private prisma: PrismaService) {}

  list(userId: string) {
    return this.prisma.coverLetter.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
      select: { id: true, title: true, jobTitle: true, companyName: true, tone: true, language: true, content: true, resumeId: true, createdAt: true, updatedAt: true },
    });
  }

  async get(userId: string, id: string) {
    const letter = await this.prisma.coverLetter.findFirst({ where: { id, userId } });
    if (!letter) throw new NotFoundException('Cover letter not found');
    return letter;
  }

  async update(userId: string, id: string, dto: UpdateCoverLetterDto) {
    await this.get(userId, id);
    return this.prisma.coverLetter.update({ where: { id }, data: dto });
  }

  async remove(userId: string, id: string) {
    await this.get(userId, id);
    await this.prisma.coverLetter.delete({ where: { id } });
    return { message: 'Deleted' };
  }
}

@UseGuards(JwtAuthGuard)
@Controller('cover-letters')
export class CoverLettersController {
  constructor(private readonly service: CoverLettersService) {}

  @Get()
  list(@CurrentUser() user: AuthUser) {
    return this.service.list(user.id);
  }

  @Get(':id')
  get(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.service.get(user.id, id);
  }

  @Put(':id')
  update(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: UpdateCoverLetterDto) {
    return this.service.update(user.id, id, dto);
  }

  @Delete(':id')
  remove(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.service.remove(user.id, id);
  }
}

@Module({ controllers: [CoverLettersController], providers: [CoverLettersService] })
export class CoverLettersModule {}
