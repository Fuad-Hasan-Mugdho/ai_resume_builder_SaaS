-- AlterTable
ALTER TABLE "ManualPaymentRequest" ADD COLUMN "autoVerified" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "PaymentSms" (
    "id" TEXT NOT NULL,
    "provider" "ManualPaymentProvider",
    "sender" TEXT,
    "body" TEXT NOT NULL,
    "transactionId" TEXT,
    "amount" DOUBLE PRECISION,
    "payerNumber" TEXT,
    "matchedPaymentId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PaymentSms_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PaymentSms_transactionId_key" ON "PaymentSms"("transactionId");

-- CreateIndex
CREATE UNIQUE INDEX "PaymentSms_matchedPaymentId_key" ON "PaymentSms"("matchedPaymentId");

-- CreateIndex
CREATE INDEX "PaymentSms_createdAt_idx" ON "PaymentSms"("createdAt");
