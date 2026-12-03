import { Body, Controller, HttpCode, Post, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { AuthUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { AiService } from './ai.service';
import { AtsDto, ChatDto, CoverLetterDto, EnhanceBulletDto, EnhanceBulletsDto, GrammarDto, SkillsDto, SummaryDto } from './dto/ai.dto';

@UseGuards(JwtAuthGuard)
@Throttle({ default: { limit: 40, ttl: 60000 } })
@Controller('ai')
export class AiController {
  constructor(private readonly ai: AiService) {}

  @Post('summary') @HttpCode(200)
  summary(@CurrentUser() user: AuthUser, @Body() dto: SummaryDto) { return this.ai.summary(user.id, dto); }

  @Post('enhance-bullet') @HttpCode(200)
  enhanceBullet(@CurrentUser() user: AuthUser, @Body() dto: EnhanceBulletDto) { return this.ai.enhanceBullet(user.id, dto); }

  @Post('enhance-bullets') @HttpCode(200)
  enhanceBullets(@CurrentUser() user: AuthUser, @Body() dto: EnhanceBulletsDto) { return this.ai.enhanceBullets(user.id, dto); }

  @Post('grammar') @HttpCode(200)
  grammar(@CurrentUser() user: AuthUser, @Body() dto: GrammarDto) { return this.ai.grammar(user.id, dto); }

  @Post('skills') @HttpCode(200)
  skills(@CurrentUser() user: AuthUser, @Body() dto: SkillsDto) { return this.ai.skills(user.id, dto); }

  @Post('ats') @HttpCode(200)
  ats(@CurrentUser() user: AuthUser, @Body() dto: AtsDto) { return this.ai.ats(user.id, dto); }

  @Post('cover-letter') @HttpCode(200)
  coverLetter(@CurrentUser() user: AuthUser, @Body() dto: CoverLetterDto) { return this.ai.coverLetter(user.id, dto); }

  @Post('chat') @HttpCode(200)
  chat(@CurrentUser() user: AuthUser, @Body() dto: ChatDto) { return this.ai.chat(user.id, dto); }
}
