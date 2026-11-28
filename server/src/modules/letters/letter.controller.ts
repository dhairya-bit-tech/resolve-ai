import { Request, Response, NextFunction } from "express";
import { letterService } from "./letter.service";

export class LetterController {
  generate = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const draft = await letterService.generateLetter(
        req.user!.id,
        req.user!.role,
        req.params.id
      );
      res.status(201).json({
        success: true,
        message: "Formal complaint notice generated and saved as draft",
        data: draft,
      });
    } catch (err) {
      next(err);
    }
  };

  listDrafts = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const drafts = await letterService.getDrafts(
        req.user!.id,
        req.user!.role,
        req.params.id
      );
      res.status(200).json({
        success: true,
        data: drafts,
      });
    } catch (err) {
      next(err);
    }
  };

  getDraftById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const draft = await letterService.getDraftById(
        req.user!.id,
        req.user!.role,
        req.params.id
      );
      res.status(200).json({
        success: true,
        data: draft,
      });
    } catch (err) {
      next(err);
    }
  };

  saveNewVersion = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const draft = await letterService.saveNewVersion(
        req.user!.id,
        req.user!.role,
        req.params.id,
        req.body.content
      );
      res.status(201).json({
        success: true,
        message: `Version ${draft.version} saved successfully`,
        data: draft,
      });
    } catch (err) {
      next(err);
    }
  };

  exportHtml = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const draft = await letterService.getDraftById(
        req.user!.id,
        req.user!.role,
        req.params.id
      );
      const html = letterService.exportHtml(draft);
      res.setHeader("Content-Type", "text/html");
      res.status(200).send(html);
    } catch (err) {
      next(err);
    }
  };
}

export const letterController = new LetterController();
