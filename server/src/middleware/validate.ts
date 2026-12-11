import { RequestHandler } from 'express';
import { ZodTypeAny } from 'zod';

/** Validates and sanitizes req.body with a zod schema. Errors are handled by errorHandler. */
export const validateBody =
  (schema: ZodTypeAny): RequestHandler =>
  (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) return next(result.error);
    req.body = result.data;
    next();
  };
