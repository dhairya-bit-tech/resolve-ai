import { Router } from "express";
import { aiController } from "./ai.controller";
import { authenticate } from "../../middleware/auth";
import rateLimit from "express-rate-limit";

export const aiRouter = Router();

aiRouter.use(authenticate);

const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  validate: { ip: false },
  keyGenerator: (req) =>
    req.ip ||
    (req.headers["x-nf-client-connection-ip"] as string) ||
    (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() ||
    "global",
  message: {
    success: false,
    error: {
      code: "AI_RATE_LIMITED",
      message: "AI service rate limit reached. Please wait a few moments before requesting another analysis.",
    },
  },
});

aiRouter.post("/complaints/:id/analyze", aiLimiter, aiController.analyzeComplaint);
aiRouter.post("/feedback", aiController.submitFeedback);
