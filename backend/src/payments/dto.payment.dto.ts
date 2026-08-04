import { IsIn, IsOptional, IsString, Length, Matches } from 'class-validator';

export class ManualPaymentDto {
  @IsString()
  resumeId!: string;

  @IsIn(['BKASH', 'NAGAD'])
  provider!: 'BKASH' | 'NAGAD';

  @IsString()
  @Matches(/^01[3-9]\d{8}$/, { message: 'Enter a valid 11-digit Bangladesh mobile number' })
  senderNumber!: string;

  @IsString()
  @Length(5, 100)
  @Matches(/^[A-Za-z0-9_-]+$/, { message: 'Transaction ID contains invalid characters' })
  transactionId!: string;
}

export class ReviewManualPaymentDto {
  @IsIn(['APPROVED', 'REJECTED'])
  status!: 'APPROVED' | 'REJECTED';

  @IsOptional()
  @IsString()
  rejectionNote?: string;
}
