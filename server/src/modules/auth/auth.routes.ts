import { Router } from "express";
import { authController } from "./auth.controller";
import { authenticate } from "../../middleware/auth";
import rateLimit from "express-rate-limit";

export const authRouter = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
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
      message: "Too many authentication requests, please try again later.",
    },
  },
});

authRouter.post("/register", authLimiter, authController.register);
authRouter.post("/login", authLimiter, authController.login);
authRouter.post("/refresh", authController.refresh);
authRouter.post("/logout", authController.logout);
authRouter.get("/me", authenticate, authController.me);
