import { Router } from "express";
import { complaintController } from "./complaint.controller";
import { authenticate } from "../../middleware/auth";

export const complaintRouter = Router();

// All complaint routes require authenticated sessions
complaintRouter.use(authenticate);

complaintRouter.post("/", complaintController.create);
complaintRouter.get("/", complaintController.list);
complaintRouter.get("/:id", complaintController.getById);
complaintRouter.patch("/:id", complaintController.update);
complaintRouter.post("/:id/transition", complaintController.transition);
complaintRouter.delete("/:id", complaintController.delete);
complaintRouter.get("/:id/events", complaintController.getEvents);
