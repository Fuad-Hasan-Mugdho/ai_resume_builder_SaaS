import { Module } from '@nestjs/common';
import { ManualPaymentsAdminController, PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';

@Module({ controllers: [PaymentsController, ManualPaymentsAdminController], providers: [PaymentsService] })
export class PaymentsModule {}
