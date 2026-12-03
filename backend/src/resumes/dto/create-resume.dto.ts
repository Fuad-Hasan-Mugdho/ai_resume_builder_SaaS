import { PartialType } from '@nestjs/mapped-types';
import { Prisma } from '@prisma/client';
import { Transform } from 'class-transformer';
import { IsIn, IsObject, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export const TEMPLATE_IDS = ['classic', 'modern', 'executive', 'minimal', 'creative', 'compact'] as const;

export class CreateResumeDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  title!: string;

  @IsOptional()
  @IsIn(TEMPLATE_IDS)
  templateId?: string;

  @IsObject()
  resumeDataJson!: Prisma.InputJsonObject;
}

export class UpdateResumeDto extends PartialType(CreateResumeDto) {}

export class CreateFromScratchDto {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  title?: string;

  @IsOptional()
  @IsIn(TEMPLATE_IDS)
  templateId?: string;

  @IsOptional()
  @IsIn(['en', 'bn'])
  language?: 'en' | 'bn';
}
