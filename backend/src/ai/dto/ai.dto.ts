import { IsIn, IsOptional, IsString } from 'class-validator';

export class GenerateSummaryDto {
  @IsString()
  jobRole!: string;

  @IsString()
  years!: string;

  @IsString()
  skills!: string;

  @IsOptional()
  @IsIn(['en', 'bn'])
  language?: 'en' | 'bn';
}

export class OptimizeResumeDto {
  @IsString()
  resumeText!: string;

  @IsString()
  jobDescription!: string;

  @IsOptional()
  @IsString()
  resumeId?: string;
}

export class CoverLetterDto {
  @IsString()
  resumeText!: string;

  @IsString()
  jobDescription!: string;

  @IsOptional()
  @IsIn(['Professional', 'Friendly', 'Formal', 'Creative'])
  tone?: 'Professional' | 'Friendly' | 'Formal' | 'Creative';

  @IsOptional()
  @IsString()
  resumeId?: string;

  @IsOptional()
  @IsIn(['en', 'bn'])
  language?: 'en' | 'bn';
}

export class ChatAssistantDto {
  @IsString()
  message!: string;

  @IsOptional()
  @IsString()
  context?: string;
}

export class EnhanceBulletDto {
  @IsString()
  bullet!: string;

  @IsOptional()
  @IsString()
  jobRole?: string;
}

export class RecommendSkillsDto {
  @IsString()
  jobRole!: string;

  @IsOptional()
  @IsString()
  currentSkills?: string;
}
