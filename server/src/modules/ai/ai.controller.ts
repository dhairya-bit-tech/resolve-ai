import { Request, Response, NextFunction } from "express";
import { aiService } from "./ai.service";
import { CreateAIFeedbackSchema } from "@resolve-ai/shared";

export class AIController {
  analyzeComplaint = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const analysis = await aiService.analyzeComplaint(
        req.user!.id,
        req.user!.role,
        req.params.id
      );
      res.status(200).json({
        success: true,
        message: "AI complaint gap analysis completed",
        data: analysis,
      });
    } catch (err) {
      next(err);
    }
  };

  submitFeedback = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const validated = CreateAIFeedbackSchema.parse(req.body);
      const feedback = await aiService.submitFeedback(req.user!.id, validated);
      res.status(201).json({
        success: true,
        message: "Feedback submitted successfully",
        data: feedback,
      });
    } catch (err) {
      next(err);
    }
  };
}

export const aiController = new AIController();
