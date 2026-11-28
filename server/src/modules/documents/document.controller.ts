import { Request, Response, NextFunction } from "express";
import { documentService } from "./document.service";
import { z } from "zod";

const InitiateUploadSchema = z.object({
  filename: z.string().min(1).max(255),
  mimeType: z.string().min(1),
  fileSize: z.number().int().positive(),
});

const CompleteUploadSchema = z.object({
  storageKey: z.string().min(1),
  originalName: z.string().min(1),
  mimeType: z.string().min(1),
  fileSize: z.number().int().positive(),
});

const ConfirmExtractionSchema = z.object({
  merchantName: z.string().optional(),
  productName: z.string().optional(),
  purchaseDate: z.string().optional(),
  purchaseAmount: z.number().optional(),
  applyToComplaint: z.boolean().default(true),
});

export class DocumentController {
  initiateUpload = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const validated = InitiateUploadSchema.parse(req.body);
      const result = await documentService.initiateUpload(
        req.user!.id,
        req.user!.role,
        req.params.id,
        validated
      );
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (err) {
      next(err);
    }
  };

  completeUpload = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const validated = CompleteUploadSchema.parse(req.body);
      const doc = await documentService.completeUpload(
        req.user!.id,
        req.user!.role,
        req.params.id,
        validated
      );
      res.status(201).json({
        success: true,
        message: "Document uploaded and queued for AI intelligence processing",
        data: doc,
      });
    } catch (err) {
      next(err);
    }
  };

  getDownloadUrl = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await documentService.getDownloadUrl(
        req.user!.id,
        req.user!.role,
        req.params.id
      );
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (err) {
      next(err);
    }
  };

  confirmExtraction = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const validated = ConfirmExtractionSchema.parse(req.body);
      const result = await documentService.confirmExtraction(
        req.user!.id,
        req.user!.role,
        req.params.id,
        validated
      );
      res.status(200).json({
        success: true,
        message: "Extracted information confirmed and applied",
        data: result,
      });
    } catch (err) {
      next(err);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await documentService.deleteDocument(
        req.user!.id,
        req.user!.role,
        req.params.id
      );
      res.status(200).json({
        success: true,
        message: "Document deleted successfully",
        data: result,
      });
    } catch (err) {
      next(err);
    }
  };
}

export const documentController = new DocumentController();
