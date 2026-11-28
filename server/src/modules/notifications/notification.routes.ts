import { Router } from "express";
import { notificationController } from "./notification.controller";
import { authenticate } from "../../middleware/auth";

export const notificationRouter = Router();
notificationRouter.use(authenticate);

notificationRouter.get("/", notificationController.list);
notificationRouter.patch("/:id/read", notificationController.markRead);
notificationRouter.post("/mark-all-read", notificationController.markAllRead);
