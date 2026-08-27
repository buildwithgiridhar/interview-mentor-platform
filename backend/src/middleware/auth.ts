import { NextFunction, Request, Response } from "express";
import { verifyToken } from "../utils/auth";
import { ApiError } from "../utils/apiError";

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;

  if (!header?.startsWith("Bearer ")) {
    return next(ApiError.unauthorized("Missing or malformed Authorization header"));
  }

  const token = header.slice("Bearer ".length).trim();
  if (!token) {
    return next(ApiError.unauthorized("Missing token"));
  }

  const payload = verifyToken(token);
  if (!payload) {
    // Covers both expired and tampered/invalid tokens — we don't distinguish
    // in the response so we don't leak which case it was.
    return next(ApiError.unauthorized("Invalid or expired token"));
  }

  req.user = payload;
  next();
}

// For public routes that behave differently when a valid admin token is
// present (e.g. showing draft problems) but must still work for anonymous
// users — never rejects the request, just leaves req.user undefined.
export function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return next();
  }
  const token = header.slice("Bearer ".length).trim();
  const payload = token ? verifyToken(token) : null;
  if (payload) {
    req.user = payload;
  }
  next();
}

export function requireRole(...roles: Array<"USER" | "ADMIN">) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(ApiError.unauthorized());
    }
    if (!roles.includes(req.user.role)) {
      return next(ApiError.forbidden("You do not have permission to perform this action"));
    }
    next();
  };
}
