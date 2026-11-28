import { Request, Response, NextFunction } from "express";
import { reminderService } from "./reminder.service";
import { CreateReminderSchema } from "@resolve-ai/shared";

export class ReminderController {
  list = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const reminders = await reminderService.getReminders(req.user!.id);
      res.status(200).json({
        success: true,
        data: reminders,
      });
    } catch (err) {
      next(err);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const validated = CreateReminderSchema.parse(req.body);
      const reminder = await reminderService.createReminder(req.user!.id, validated);
      res.status(201).json({
        success: true,
        message: "Dispute follow-up reminder scheduled",
        data: reminder,
      });
    } catch (err) {
      next(err);
    }
  };

  updateStatus = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { status } = req.body;
      const updated = await reminderService.updateStatus(req.user!.id, req.params.id, status);
      res.status(200).json({
        success: true,
        message: "Reminder updated",
        data: updated,
      });
    } catch (err) {
      next(err);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await reminderService.deleteReminder(req.user!.id, req.params.id);
      res.status(200).json({
        success: true,
        message: "Reminder deleted",
      });
    } catch (err) {
      next(err);
    }
  };
}

export const reminderController = new ReminderController();
