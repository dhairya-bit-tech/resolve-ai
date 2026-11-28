import { Router } from "express";
import { letterController } from "./letter.controller";
import { authenticate } from "../../middleware/auth";

export const letterRouter = Router();
letterRouter.use(authenticate);

// Attached to /api/v1/complaints/:id/generate-letter
export const complaintLetterRouter = Router({ mergeParams: true });
complaintLetterRouter.use(authenticate);
complaintLetterRouter.post("/generate-letter", letterController.generate);
complaintLetterRouter.get("/drafts", letterController.listDrafts);
complaintLetterRouter.post("/drafts", letterController.saveNewVersion);

// Attached to /api/v1/drafts/:id
letterRouter.get("/:id", letterController.getDraftById);
letterRouter.get("/:id/export", letterController.exportHtml);
