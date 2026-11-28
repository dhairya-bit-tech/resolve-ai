import { prisma } from "../../services/prisma";
import { NotificationType } from "@resolve-ai/shared";

export class NotificationService {
  async getNotifications(userId: string, limit = 20) {
    const notifications = await prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: limit,
    });

    const unreadCount = await prisma.notification.count({
      where: {
        userId,
        readAt: null,
      },
    });

    return {
      notifications,
      unreadCount,
    };
  }

  async markAsRead(userId: string, notificationId: string) {
    const notification = await prisma.notification.findFirst({
      where: {
        id: notificationId,
        userId,
      },
    });

    if (!notification) {
      const err: any = new Error("Notification not found");
      err.statusCode = 404;
      err.code = "NOT_FOUND";
      throw err;
    }

    return await prisma.notification.update({
      where: { id: notificationId },
      data: { readAt: new Date() },
    });
  }

  async markAllAsRead(userId: string) {
    return await prisma.notification.updateMany({
      where: {
        userId,
        readAt: null,
      },
      data: { readAt: new Date() },
    });
  }

  async createNotification(userId: string, title: string, message: string, type: NotificationType = "SYSTEM") {
    return await prisma.notification.create({
      data: {
        userId,
        title,
        message,
        type,
      },
    });
  }
}

export const notificationService = new NotificationService();
