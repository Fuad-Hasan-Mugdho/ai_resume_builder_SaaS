import { Transform } from 'class-transformer';
import { IsIn, IsOptional, IsString, Length, Matches, MaxLength } from 'class-validator';

export class ManualPaymentDto {
  @IsString()
  resumeId!: string;

  @IsIn(['BKASH', 'NAGAD'])
  provider!: 'BKASH' | 'NAGAD';

  @Transform(({ value }) => (typeof value === 'string' ? value.replace(/[\s-]/g, '').replace(/^\+?88/, '') : value))
  @IsString()
  @Matches(/^01[3-9]\d{8}$/, { message: 'Enter the 11-digit mobile number you paid from (01XXXXXXXXX)' })
  senderNumber!: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toUpperCase() : value))
  @IsString()
  @Length(6, 30, { message: 'Transaction ID should be 6–30 characters' })
  @Matches(/^[A-Z0-9]+$/, { message: 'Transaction ID can only contain letters and numbers' })
  transactionId!: string;
}

export class ReviewManualPaymentDto {
  @IsIn(['APPROVED', 'REJECTED'])
  status!: 'APPROVED' | 'REJECTED';

  @IsOptional()
  @IsString()
  @MaxLength(300)
  rejectionNote?: string;
}
