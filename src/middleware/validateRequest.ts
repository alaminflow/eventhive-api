import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";
import AppError, { type TErrorItem } from "../utils/AppError.js";

type TSchemas = {
  params?: ZodType;
  query?: ZodType;
  body?: ZodType;
};

const validateRequest = (schemas: TSchemas) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const errors: TErrorItem[] = [];

    for (const part of ["params", "query", "body"] as const) {
      const schema = schemas[part];
      if (!schema) continue;

      const input = part === "body" ? (req.body ?? {}) : req[part];
      const result = schema.safeParse(input);

      if (!result.success) {
        for (const issue of result.error.issues) {
          errors.push({
            field: issue.path.length ? issue.path.map(String).join(".") : part,
            message: issue.message,
          });
        }
      } else if (part === "body") {
        req.body = result.data; // cleaned body (unknown keys removed)
      }
    }

    if (errors.length) {
      return next(new AppError(400, "Validation Error", errors));
    }
    next();
  };
};

export default validateRequest;
