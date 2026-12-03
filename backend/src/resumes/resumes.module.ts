import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { PrintController } from '../print/print.controller';
import { ResumesController } from './resumes.controller';
import { ResumesService } from './resumes.service';

@Module({ imports: [AuthModule], controllers: [ResumesController, PrintController], providers: [ResumesService], exports: [ResumesService] })
export class ResumesModule {}
