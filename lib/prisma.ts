import { PrismaClient } from "@prisma/client";

declare global {
  // لمنع إنشاء PrismaClient عدة مرات أثناء التطوير (Hot Reload)
  var prisma: PrismaClient | undefined;
}

export const prisma =
  global.prisma ??
  new PrismaClient({
    log: ["query"], // اختياري: يطبع الاستعلامات في console
  });

if (process.env.NODE_ENV !== "production") global.prisma = prisma;