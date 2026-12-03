import { IsArray, IsIn, IsInt, IsObject, IsOptional, IsString, MaxLength, Min, Max, ArrayMaxSize } from 'class-validator';

type Lang = 'en' | 'bn';

class Base {
  @IsOptional()
  @IsIn(['en', 'bn'])
  language?: Lang;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1_000_000)
  seed?: number;
}

/** Either a saved resume id or an unsaved resume document. */
class ResumeSource extends Base {
  @IsOptional()
  @IsString()
  resumeId?: string;

  @IsOptional()
  @IsObject()
  resume?: Record<string, unknown>;
}

export class SummaryDto extends ResumeSource {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  jobRole?: string;

  @IsOptional()
  @IsIn(['professional', 'confident', 'friendly'])
  tone?: 'professional' | 'confident' | 'friendly';
}

export class EnhanceBulletDto extends Base {
  @IsString()
  @MaxLength(600)
  text!: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  jobRole?: string;
}

export class EnhanceBulletsDto extends Base {
  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  @MaxLength(600, { each: true })
  bullets!: string[];

  @IsOptional()
  @IsString()
  @MaxLength(120)
  jobRole?: string;
}

export class GrammarDto extends Base {
  @IsString()
  @MaxLength(12000)
  text!: string;
}

export class SkillsDto extends ResumeSource {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  jobRole?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(100)
  @IsString({ each: true })
  currentSkills?: string[];

  @IsOptional()
  @IsString()
  @MaxLength(15000)
  jobDescription?: string;
}

export class AtsDto extends ResumeSource {
  @IsOptional()
  @IsString()
  @MaxLength(15000)
  jobDescription?: string;
}

export class CoverLetterDto extends ResumeSource {
  @IsOptional()
  @IsString()
  @MaxLength(15000)
  jobDescription?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  jobTitle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  companyName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  hiringManager?: string;

  @IsIn(['professional', 'friendly', 'formal', 'creative'])
  tone!: 'professional' | 'friendly' | 'formal' | 'creative';

  @IsOptional()
  @IsIn([true, false])
  save?: boolean;
}

export class ChatDto extends ResumeSource {
  @IsString()
  @MaxLength(2000)
  message!: string;

  @IsOptional()
  @IsString()
  @MaxLength(4000)
  context?: string;
}
