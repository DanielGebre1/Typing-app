import type { Request, Response, NextFunction } from "express";
import type { z } from "zod";
import { AppError } from "./errorHandler.js";

type Source = "body" | "query" | "params";

export function validate<T extends z.ZodTypeAny>(schema: T, source: Source = "body") {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const value = req[source];
    const result = schema.safeParse(value);
    if (result.success) {
      req[source] = result.data;
      next();
      return;
    }
    const first = result.error.errors[0];
    const message = first ? `${first.path.join(".")}: ${first.message}` : "Validation failed";
    next(new AppError(400, message, "VALIDATION_ERROR"));
  };
}
