import { PaymentsService } from './payments.service';

type Payment = { id: string; userId: string; resumeId: string; provider: 'BKASH' | 'NAGAD'; senderNumber: string; transactionId: string; amount: number; status: string; autoVerified?: boolean };
type Sms = { id: string; transactionId: string | null; provider: 'BKASH' | 'NAGAD' | null; amount: number | null; payerNumber?: string | null; matchedPaymentId: string | null };

function setup(payments: Payment[]) {
  const sms: Sms[] = [];
  const prisma = {
    paymentSms: {
      findUnique: jest.fn(async ({ where }) => sms.find((item) => item.transactionId === where.transactionId) ?? null),
      create: jest.fn(async ({ data }) => { const row = { id: `s${sms.length}`, matchedPaymentId: null, transactionId: null, provider: null, amount: null, ...data }; sms.push(row); return row; }),
      updateMany: jest.fn(async ({ where, data }) => {
        const row = sms.find((item) => item.id === where.id && item.matchedPaymentId === where.matchedPaymentId);
        if (!row) return { count: 0 };
        Object.assign(row, data);
        return { count: 1 };
      }),
      update: jest.fn(async ({ where, data }) => Object.assign(sms.find((item) => item.id === where.id)!, data)),
    },
    manualPaymentRequest: {
      findFirst: jest.fn(async ({ where }) => payments.find((item) => item.transactionId.toLowerCase() === where.transactionId.equals.toLowerCase() && item.status === where.status) ?? null),
      updateMany: jest.fn(async ({ where, data }) => {
        const row = payments.find((item) => item.id === where.id && item.status === where.status);
        if (!row) return { count: 0 };
        Object.assign(row, data);
        return { count: 1 };
      }),
      findUniqueOrThrow: jest.fn(async ({ where }) => ({ ...payments.find((item) => item.id === where.id)!, user: { name: 'Rahim Uddin', email: 'r@example.com' }, resume: { title: 'CV' } })),
    },
  };
  const notifications = { create: jest.fn() };
  const mail = { send: jest.fn() };
  const service = new PaymentsService(prisma as never, mail as never, notifications as never);
  return { service, sms, notifications };
}

const pending = (overrides: Partial<Payment> = {}): Payment => ({ id: 'p1', userId: 'u1', resumeId: 'r1', provider: 'BKASH', senderNumber: '01712345678', transactionId: 'BL12ABC3DE', amount: 20, status: 'PENDING', ...overrides });
const bkash = (amount = '20.00', trx = 'BL12ABC3DE', from = '01712345678') => `You have received Tk ${amount} from ${from}. Ref N/A. Fee Tk 0.00. Balance Tk 1,234.56. TrxID ${trx} at 06/12/2026 10:30`;

describe('PaymentsService SMS verification', () => {
  it('approves the pending payment whose TrxID and amount match', async () => {
    const payment = pending();
    const { service, notifications, sms } = setup([payment]);
    await expect(service.ingestSms('bKash', bkash())).resolves.toMatchObject({ parsed: true, matched: true });
    expect(payment).toMatchObject({ status: 'APPROVED', autoVerified: true });
    expect(sms[0].matchedPaymentId).toBe('p1');
    expect(notifications.create).toHaveBeenCalledWith('u1', expect.objectContaining({ type: 'PAYMENT_APPROVED' }));
  });

  it('leaves the payment pending when the SMS amount is too small', async () => {
    const payment = pending();
    const { service } = setup([payment]);
    await expect(service.ingestSms('bKash', bkash('10.00'))).resolves.toMatchObject({ matched: false });
    expect(payment.status).toBe('PENDING');
  });

  it('leaves the payment for the admin when ৳1 is sent', async () => {
    const payment = pending();
    const { service } = setup([payment]);
    await service.ingestSms('bKash', bkash('1.00'));
    expect(payment.status).toBe('PENDING');
  });

  it('leaves the payment for the admin when the money came from another number', async () => {
    const payment = pending();
    const { service, sms } = setup([payment]);
    await expect(service.ingestSms('bKash', bkash('20.00', 'BL12ABC3DE', '01898765432'))).resolves.toMatchObject({ matched: false });
    expect(payment.status).toBe('PENDING');
    expect(sms[0].matchedPaymentId).toBeNull();
  });

  it('does not match a Nagad SMS to a bKash payment', async () => {
    const payment = pending();
    const { service } = setup([payment]);
    await service.ingestSms('NAGAD', 'Money Received. Amount: Tk 20.00 Sender: 01812345678 TxnID: BL12ABC3DE Balance: Tk 5.00');
    expect(payment.status).toBe('PENDING');
  });

  it('stores the SMS and approves later when the user submits after it arrived', async () => {
    const payments: Payment[] = [];
    const { service } = setup(payments);
    await expect(service.ingestSms('bKash', bkash())).resolves.toMatchObject({ parsed: true, matched: false });
    const payment = pending();
    payments.push(payment);
    // matchSms is what submitManualPayment calls right after creating the payment.
    await expect((service as unknown as { matchSms: (trx: string) => Promise<boolean> }).matchSms('BL12ABC3DE')).resolves.toBe(true);
    expect(payment.status).toBe('APPROVED');
  });

  it('ignores a repeated SMS and never approves twice', async () => {
    const payment = pending();
    const { service, notifications, sms } = setup([payment]);
    await service.ingestSms('bKash', bkash());
    await expect(service.ingestSms('bKash', bkash())).resolves.toMatchObject({ matched: false });
    expect(sms).toHaveLength(1);
    expect(notifications.create).toHaveBeenCalledTimes(1);
  });

  it('keeps SMS that are not payments without approving anything', async () => {
    const { service, sms } = setup([pending()]);
    await expect(service.ingestSms('bKash', 'Your bKash verification code is 123456')).resolves.toMatchObject({ parsed: false });
    expect(sms[0].transactionId).toBeNull();
  });
});
