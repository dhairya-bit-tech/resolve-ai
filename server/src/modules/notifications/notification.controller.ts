import { Request, Response, NextFunction } from "express";
import { notificationService } from "./notification.service";

export class NotificationController {
  list = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 20;
      const data = await notificationService.getNotifications(req.user!.id, limit);
      res.status(200).json({
        success: true,
        data,
      });
    } catch (err) {
      next(err);
    }
  };

  markRead = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const updated = await notificationService.markAsRead(req.user!.id, req.params.id);
      res.status(200).json({
        success: true,
        message: "Notification marked as read",
        data: updated,
      });
    } catch (err) {
      next(err);
    }
  };

  markAllRead = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await notificationService.markAllAsRead(req.user!.id);
      res.status(200).json({
        success: true,
        message: "All notifications marked as read",
      });
    } catch (err) {
      next(err);
    }
  };
}

export const notificationController = new NotificationController();
