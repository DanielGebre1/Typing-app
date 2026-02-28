import type { Request, Response, NextFunction } from "express";

export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public code?: string
  ) {
    super(message);
    this.name = "AppError";
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.code && { code: err.code }),
    });
    return;
  }

  if (err instanceof Error) {
    const isDev = process.env.NODE_ENV !== "production";
    res.status(500).json({
      success: false,
      message: isDev ? err.message : "Internal server error",
      ...(isDev && err.stack && { stack: err.stack }),
    });
    return;
  }

  res.status(500).json({
    success: false,
    message: "Internal server error",
  });
}
