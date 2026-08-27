import { createApp } from "./app";
import { env } from "./config/env";
import { prisma } from "./config/prisma";

const app = createApp();

const server = app.listen(env.PORT, () => {
  console.log(`🚀 Server listening on port ${env.PORT} [${env.NODE_ENV}]`);
});

// Without this, killing the process (e.g. during a deploy) drops in-flight
// requests and can leave Postgres connections dangling.
async function shutdown(signal: string) {
  console.log(`\n${signal} received. Shutting down gracefully...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });

  // Force-exit if graceful shutdown hangs (e.g. a request never resolves).
  setTimeout(() => {
    console.error("Forced shutdown after timeout");
    process.exit(1);
  }, 10_000).unref();
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

// Last line of defense — log and exit rather than continuing in a corrupted
// state on an error that slipped past all other handling.
process.on("unhandledRejection", (reason) => {
  console.error("Unhandled promise rejection:", reason);
  process.exit(1);
});
