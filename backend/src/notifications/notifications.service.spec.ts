import { NotFoundException } from '@nestjs/common';
import { NotificationsService } from './notifications.service';

function setup() {
  const prisma = {
    notification: {
      create: jest.fn(async ({ data }) => ({ id: 'n1', ...data })),
      findMany: jest.fn(async () => [{ id: 'n1' }]),
      count: jest.fn(async () => 1),
      updateMany: jest.fn(async () => ({ count: 1 })),
      findFirst: jest.fn(async () => null),
    },
  };
  return { prisma, service: new NotificationsService(prisma as never) };
}

describe('NotificationsService', () => {
  it('lists the latest notifications with an unread count', async () => {
    const { prisma, service } = setup();
    await expect(service.list('u1')).resolves.toEqual({ items: [{ id: 'n1' }], unread: 1 });
    expect(prisma.notification.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { userId: 'u1' }, take: 20 }));
    expect(prisma.notification.count).toHaveBeenCalledWith({ where: { userId: 'u1', readAt: null } });
  });

  it('only marks the owner\'s notification as read', async () => {
    const { prisma, service } = setup();
    await service.markRead('u1', 'n1');
    expect(prisma.notification.updateMany).toHaveBeenCalledWith(expect.objectContaining({ where: { id: 'n1', userId: 'u1', readAt: null } }));
  });

  it('rejects notifications that belong to someone else', async () => {
    const { prisma, service } = setup();
    prisma.notification.updateMany.mockResolvedValueOnce({ count: 0 });
    await expect(service.markRead('u2', 'n1')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('is a no-op when an owned notification is already read', async () => {
    const { prisma, service } = setup();
    prisma.notification.updateMany.mockResolvedValueOnce({ count: 0 });
    prisma.notification.findFirst.mockResolvedValueOnce({ id: 'n1' } as never);
    await expect(service.markRead('u1', 'n1')).resolves.toEqual({ ok: true });
  });
});
