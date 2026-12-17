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
  validate: { ip: false },
  keyGenerator: (req) =>
    req.ip ||
    (req.headers["x-nf-client-connection-ip"] as string) ||
    (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() ||
    "global",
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
