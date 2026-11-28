import { Router, Request, Response, NextFunction } from "express";
import { ragService } from "../../services/rag";
import { authenticate } from "../../middleware/auth";
import { AskAssistantSchema } from "@resolve-ai/shared";
import rateLimit from "express-rate-limit";

export const ragRouter = Router();
ragRouter.use(authenticate);

const assistantLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 40,
  message: {
    success: false,
    error: {
      code: "RATE_LIMITED",
      message: "Assistant rate limit reached. Please wait before asking another question.",
    },
  },
});

ragRouter.post("/ask", assistantLimiter, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validated = AskAssistantSchema.parse(req.body);
    const answer = await ragService.askAssistant(
      req.user!.id,
      validated.question,
      validated.conversationId
    );
    res.status(200).json({
      success: true,
      data: answer,
    });
  } catch (err) {
    next(err);
  }
});
