import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";

export interface AppError extends Error {
  statusCode?: number;
  code?: string;
  details?: any;
}

export function errorHandler(
  err: AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  const isZod = err instanceof ZodError || err.name === "ZodError";
  const statusCode = err.statusCode || (isZod ? 400 : 500);
  const code = err.code || (isZod ? "VALIDATION_ERROR" : "INTERNAL_SERVER_ERROR");

  const response: any = {
    success: false,
    error: {
      code,
      message: err.message || "An unexpected error occurred",
    },
  };

  if (isZod && "errors" in err) {
    response.error.details = (err as ZodError).errors.map((e) => ({
      field: e.path.join("."),
      message: e.message,
    }));
  } else if (err.details) {
    response.error.details = err.details;
  }

  if (process.env.NODE_ENV === "development" && statusCode === 500) {
    response.error.stack = err.stack;
  }

  res.status(statusCode).json(response);
}
