import { NextFunction, Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { ApiError } from "../utils/apiError";
import { env } from "../config/env";

// Must be registered LAST, after all routes, and must keep all 4 params
// (req, res, next) even though `next` is unused — Express only treats a
// middleware as an error handler if its function signature has arity 4.
export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      error: err.message,
      details: err.details,
    });
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      // Unique constraint violation — e.g. duplicate email or slug.
      return res.status(409).json({
        error: "A record with this value already exists",
        target: err.meta?.target,
      });
    }
    if (err.code === "P2025") {
      return res.status(404).json({ error: "Record not found" });
    }
  }

  // Anything else is unexpected — log it fully server-side, but never leak
  // stack traces or raw error messages to the client in production.
  console.error(`[unhandled error] ${req.method} ${req.path}:`, err);

  return res.status(500).json({
    error: "Internal server error",
    ...(env.NODE_ENV !== "production" && {
      debug: err instanceof Error ? err.message : String(err),
    }),
  });
}

export function notFoundHandler(req: Request, res: Response) {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found` });
}
