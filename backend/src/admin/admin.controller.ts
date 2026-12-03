import { Body, Controller, Delete, Get, Param, Post, Put, Query, UseGuards } from '@nestjs/common';
import { AuthUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { Roles, RolesGuard } from '../common/guards/roles.guard';
import { AdminService } from './admin.service';
import { CreateTemplateDto, UpdateTemplateDto } from './dto.template';
import { UpdateUserDto } from './dto.user';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
@Controller('admin')
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  @Get('analytics')
  analytics() {
    return this.admin.analytics();
  }

  @Get('users')
  users(@Query('q') q?: string) {
    return this.admin.users(q);
  }

  @Put('users/:id')
  updateUser(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: UpdateUserDto) {
    return this.admin.updateUser(user.id, id, dto);
  }

  @Delete('users/:id')
  deleteUser(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.admin.deleteUser(user.id, id);
  }

  @Post('users/:id/reset-token')
  resetToken(@Param('id') id: string) {
    return this.admin.createPasswordResetToken(id);
  }

  @Get('content')
  content() {
    return this.admin.content();
  }

  @Delete('content/resumes/:id')
  deleteResume(@Param('id') id: string) {
    return this.admin.deleteResume(id);
  }

  @Delete('content/cover-letters/:id')
  deleteCoverLetter(@Param('id') id: string) {
    return this.admin.deleteCoverLetter(id);
  }

  @Get('templates')
  templates() {
    return this.admin.templates();
  }

  @Post('templates')
  createTemplate(@Body() dto: CreateTemplateDto) {
    return this.admin.createTemplate(dto);
  }

  @Put('templates/:id')
  updateTemplate(@Param('id') id: string, @Body() dto: UpdateTemplateDto) {
    return this.admin.updateTemplate(id, dto);
  }

  @Delete('templates/:id')
  deleteTemplate(@Param('id') id: string) {
    return this.admin.deleteTemplate(id);
  }
}
