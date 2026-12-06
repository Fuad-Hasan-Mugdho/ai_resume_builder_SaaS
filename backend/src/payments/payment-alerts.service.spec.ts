import { PaymentAlertsService } from './payment-alerts.service';

type Row = { id: string; provider: string; transactionId: string; senderNumber: string; amount: number; status: string; createdAt: Date; staleAlertedAt: Date | null };

function setup(rows: Row[]) {
  const prisma = {
    manualPaymentRequest: {
      findMany: jest.fn(async ({ where }) => rows.filter((row) => row.status === 'PENDING' && row.staleAlertedAt === null && row.createdAt <= where.createdAt.lte)),
      updateMany: jest.fn(async ({ where, data }) => {
        const hit = rows.filter((row) => where.id.in.includes(row.id) && row.staleAlertedAt === null);
        hit.forEach((row) => Object.assign(row, data));
        return { count: hit.length };
      }),
      count: jest.fn(async () => rows.filter((row) => row.status === 'PENDING').length),
    },
    user: { findMany: jest.fn(async () => [{ id: 'admin1' }]) },
  };
  const notifications = { create: jest.fn() };
  const mail = { send: jest.fn() };
  return { service: new PaymentAlertsService(prisma as never, mail as never, notifications as never), notifications };
}

const NOW = new Date('2026-12-06T12:00:00Z');
const row = (id: string, minutesAgo: number, status = 'PENDING'): Row => ({
  id, provider: 'BKASH', transactionId: `TRX${id}`, senderNumber: '01700000001', amount: 20, status,
  createdAt: new Date(NOW.getTime() - minutesAgo * 60_000), staleAlertedAt: null,
});

describe('PaymentAlertsService', () => {
  it('alerts the admins once about payments pending longer than the limit', async () => {
    const rows = [row('old', 15), row('new', 3), row('done', 30, 'APPROVED')];
    const { service, notifications } = setup(rows);
    await expect(service.check(NOW)).resolves.toBe(1);
    expect(notifications.create).toHaveBeenCalledWith('admin1', expect.objectContaining({ type: 'ADMIN_PAYMENTS_WAITING', link: '/admin?tab=payments' }));
    expect(rows[0].staleAlertedAt).toEqual(NOW);

    // The same payment is never reported twice.
    notifications.create.mockClear();
    await expect(service.check(NOW)).resolves.toBe(0);
    expect(notifications.create).not.toHaveBeenCalled();
  });

  it('reports a payment once it crosses the limit later', async () => {
    const rows = [row('p', 5)];
    const { service } = setup(rows);
    await expect(service.check(NOW)).resolves.toBe(0);
    await expect(service.check(new Date(NOW.getTime() + 6 * 60_000))).resolves.toBe(1);
  });

  it('groups several stale payments into one alert', async () => {
    const { service, notifications } = setup([row('a', 20), row('b', 12)]);
    await service.check(NOW);
    expect(notifications.create).toHaveBeenCalledTimes(1);
    expect(notifications.create.mock.calls[0][1].title).toMatch(/^2 payments/);
  });
});
