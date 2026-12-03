import { PartialType } from '@nestjs/mapped-types';
import { IsBoolean, IsIn, IsString, MaxLength, MinLength } from 'class-validator';
import { TEMPLATE_IDS } from '../resumes/dto/create-resume.dto';

export class CreateTemplateDto {
  @IsString()
  @MinLength(2)
  @MaxLength(60)
  name!: string;

  @IsString()
  @MaxLength(300)
  thumbnail!: string;

  /** Which built-in layout renders this template. */
  @IsIn(TEMPLATE_IDS)
  htmlStructure!: string;

  @IsBoolean()
  isPremium!: boolean;
}

export class UpdateTemplateDto extends PartialType(CreateTemplateDto) {}
