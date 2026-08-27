import { PrismaClient } from "@prisma/client";

// ts-node-dev hot-reloads modules on every save. Without a global singleton,
// each reload would open a fresh PrismaClient and eventually exhaust the
// Postgres connection pool in dev.
declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined;
}

export const prisma =
  global.__prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  global.__prisma = prisma;
}
