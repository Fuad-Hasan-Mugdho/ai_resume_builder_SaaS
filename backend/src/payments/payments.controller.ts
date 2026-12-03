import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { AuthUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { Roles, RolesGuard } from '../common/guards/roles.guard';
import { ManualPaymentDto, ReviewManualPaymentDto } from './dto.payment.dto';
import { PaymentsService } from './payments.service';

@UseGuards(JwtAuthGuard)
@Controller('payments')
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  @Post('manual')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  manualPayment(@CurrentUser() user: AuthUser, @Body() dto: ManualPaymentDto) {
    return this.payments.submitManualPayment(user.id, dto);
  }

  @Get('manual/status')
  manualPaymentStatus(@CurrentUser() user: AuthUser) {
    return this.payments.manualPaymentStatus(user.id);
  }
}

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
@Controller('admin/manual-payments')
export class ManualPaymentsAdminController {
  constructor(private readonly payments: PaymentsService) {}

  @Get()
  list(@Query('status') status?: string) {
    return this.payments.listManualPayments(status);
  }

  @Patch(':id')
  review(@Param('id') id: string, @Body() dto: ReviewManualPaymentDto) {
    return this.payments.reviewManualPayment(id, dto);
  }
}
