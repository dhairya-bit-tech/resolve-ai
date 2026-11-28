import { Router } from "express";
import { documentController } from "./document.controller";
import { authenticate } from "../../middleware/auth";

export const documentRouter = Router();

documentRouter.use(authenticate);

// Attached to /api/v1/complaints/:id/documents
export const complaintDocumentRouter = Router({ mergeParams: true });
complaintDocumentRouter.use(authenticate);
complaintDocumentRouter.post("/upload-url", documentController.initiateUpload);
complaintDocumentRouter.post("/complete", documentController.completeUpload);

// Attached to /api/v1/documents
documentRouter.get("/:id/download", documentController.getDownloadUrl);
documentRouter.post("/:id/confirm-extraction", documentController.confirmExtraction);
documentRouter.delete("/:id", documentController.delete);
