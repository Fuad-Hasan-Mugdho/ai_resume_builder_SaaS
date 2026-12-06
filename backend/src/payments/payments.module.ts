import { Module } from '@nestjs/common';
import { ManualPaymentsAdminController, PaymentsController, SmsWebhookController } from './payments.controller';
import { PaymentAlertsService } from './payment-alerts.service';
import { PaymentsService } from './payments.service';

@Module({ controllers: [PaymentsController, ManualPaymentsAdminController, SmsWebhookController], providers: [PaymentsService, PaymentAlertsService] })
export class PaymentsModule {}
