import { PrismaClient } from "@prisma/client";
import { logger } from "../middleware/logger.js";

export const prisma = new PrismaClient({
  log: [
    { level: "query", emit: "event" },
    { level: "error", emit: "event" },
    { level: "info", emit: "event" },
    { level: "warn", emit: "event" },
  ],
});

prisma.$on("error", (e) => {
  logger.error(e, "Prisma error");
});

prisma.$on("warn", (e) => {
  logger.warn(e, "Prisma warning");
});
