import { prisma } from "../../services/prisma";
import { CreateReminderInput, ReminderStatus } from "@resolve-ai/shared";

export class ReminderService {
  async getReminders(userId: string) {
    return await prisma.reminder.findMany({
      where: { userId },
      include: {
        complaint: {
          select: {
            id: true,
            title: true,
            companyName: true,
            status: true,
          },
        },
      },
      orderBy: { scheduledAt: "asc" },
    });
  }

  async createReminder(userId: string, data: CreateReminderInput) {
    if (data.complaintId) {
      const complaint = await prisma.complaint.findUnique({
        where: { id: data.complaintId },
      });
      if (!complaint || complaint.userId !== userId) {
        const err: any = new Error("Invalid complaint ID");
        err.statusCode = 400;
        err.code = "BAD_REQUEST";
        throw err;
      }
    }

    return await prisma.reminder.create({
      data: {
        userId,
        complaintId: data.complaintId || null,
        title: data.title,
        scheduledAt: new Date(data.scheduledAt),
        status: "SCHEDULED",
      },
    });
  }

  async updateStatus(userId: string, reminderId: string, status: ReminderStatus) {
    const reminder = await prisma.reminder.findFirst({
      where: { id: reminderId, userId },
    });

    if (!reminder) {
      const err: any = new Error("Reminder not found");
      err.statusCode = 404;
      err.code = "NOT_FOUND";
      throw err;
    }

    return await prisma.reminder.update({
      where: { id: reminderId },
      data: { status },
    });
  }

  async deleteReminder(userId: string, reminderId: string) {
    const reminder = await prisma.reminder.findFirst({
      where: { id: reminderId, userId },
    });

    if (!reminder) {
      const err: any = new Error("Reminder not found");
      err.statusCode = 404;
      err.code = "NOT_FOUND";
      throw err;
    }

    return await prisma.reminder.delete({
      where: { id: reminderId },
    });
  }
}

export const reminderService = new ReminderService();
