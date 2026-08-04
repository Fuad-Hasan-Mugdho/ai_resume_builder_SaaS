import { Body, Controller, ForbiddenException, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { ManualPaymentDto, ReviewManualPaymentDto } from './dto.payment.dto';
import { Throttle } from '@nestjs/throttler';

@UseGuards(JwtAuthGuard)
@Controller('payments')
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  @Post('manual')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  manualPayment(@CurrentUser() user: { id: string }, @Body() dto: ManualPaymentDto) {
    return this.payments.submitManualPayment(user.id, dto);
  }

  @Get('manual/status')
  manualPaymentStatus(@CurrentUser() user: { id: string }) {
    return this.payments.manualPaymentStatus(user.id);
  }

}

@UseGuards(JwtAuthGuard)
@Controller('admin/manual-payments')
export class ManualPaymentsAdminController {
  constructor(private readonly payments: PaymentsService) {}

  @Get()
  list(@CurrentUser() user: { role: 'ADMIN' | 'USER' }) {
    if (user.role !== 'ADMIN') throw new ForbiddenException('Admin access required');
    return this.payments.listManualPayments();
  }

  @Patch(':id')
  review(@CurrentUser() user: { role: 'ADMIN' | 'USER' }, @Param('id') id: string, @Body() dto: ReviewManualPaymentDto) {
    if (user.role !== 'ADMIN') throw new ForbiddenException('Admin access required');
    return this.payments.reviewManualPayment(id, dto);
  }
}
