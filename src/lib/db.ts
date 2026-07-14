import { PrismaClient } from "@prisma/client";

// In dev, Next.js hot-reloads modules, which would create a new PrismaClient
// on every save and eventually exhaust database connections. We stash a single
// instance on the global object so it survives reloads.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
