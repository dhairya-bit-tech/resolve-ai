import { Router } from "express";
import { reminderController } from "./reminder.controller";
import { authenticate } from "../../middleware/auth";

export const reminderRouter = Router();
reminderRouter.use(authenticate);

reminderRouter.get("/", reminderController.list);
reminderRouter.post("/", reminderController.create);
reminderRouter.patch("/:id/status", reminderController.updateStatus);
reminderRouter.delete("/:id", reminderController.delete);
