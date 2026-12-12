import { Request, Response, NextFunction } from "express";
import { authService } from "./auth.service";
import { RegisterSchema, LoginSchema } from "@resolve-ai/shared";

export class AuthController {
  private setRefreshCookie(req: Request, res: Response, token: string) {
    const isHttps = req.secure || req.headers["x-forwarded-proto"] === "https";
    res.cookie("refreshToken", token, {
      httpOnly: true,
      secure: isHttps,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });
  }

  register = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const validated = RegisterSchema.parse(req.body);
      const result = await authService.register(validated);

      this.setRefreshCookie(req, res, result.tokens.rawRefreshToken);
      res.status(201).json({
        success: true,
        message: "User registered successfully",
        data: {
          user: result.user,
          accessToken: result.tokens.accessToken,
        },
      });
    } catch (err) {
      next(err);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const validated = LoginSchema.parse(req.body);
      const result = await authService.login(validated);

      this.setRefreshCookie(req, res, result.tokens.rawRefreshToken);
      res.status(200).json({
        success: true,
        message: "Login successful",
        data: {
          user: result.user,
          accessToken: result.tokens.accessToken,
        },
      });
    } catch (err) {
      next(err);
    }
  };

  refresh = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const rawToken = req.cookies.refreshToken;
      const result = await authService.refreshToken(rawToken);

      this.setRefreshCookie(req, res, result.tokens.rawRefreshToken);
      res.status(200).json({
        success: true,
        data: {
          accessToken: result.tokens.accessToken,
        },
      });
    } catch (err) {
      next(err);
    }
  };

  logout = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const rawToken = req.cookies.refreshToken;
      await authService.logout(rawToken);

      res.clearCookie("refreshToken");
      res.status(200).json({
        success: true,
        message: "Logged out successfully",
      });
    } catch (err) {
      next(err);
    }
  };

  me = async (req: Request, res: Response) => {
    res.status(200).json({
      success: true,
      data: {
        user: req.user,
      },
    });
  };
}

export const authController = new AuthController();
