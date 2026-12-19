import "server-only";
import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

/** Shared Postgres-backed fixed-window limiter; consistent across Vercel instances. */
export async function enforceRateLimit(request: Request, scope: string, limit: number, windowMs: number) {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = request.headers.get("x-real-ip") ?? forwarded?.split(",").at(-1)?.trim() ?? "unknown-client";
  const key = createHash("sha256").update(`${scope}:${ip}`).digest("hex");
  const now = new Date();
  const resetBefore = new Date(now.getTime() - windowMs);
  const expiresAt = new Date(now.getTime() + windowMs);
  const [row] = await prisma.$queryRaw<Array<{ requestCount: number; windowStartedAt: Date }>>(Prisma.sql`
    INSERT INTO "ApiRateLimit" ("key", "windowStartedAt", "requestCount", "expiresAt")
    VALUES (${key}, ${now}, 1, ${expiresAt})
    ON CONFLICT ("key") DO UPDATE SET
      "requestCount" = CASE WHEN "ApiRateLimit"."windowStartedAt" <= ${resetBefore} THEN 1 ELSE "ApiRateLimit"."requestCount" + 1 END,
      "windowStartedAt" = CASE WHEN "ApiRateLimit"."windowStartedAt" <= ${resetBefore} THEN ${now} ELSE "ApiRateLimit"."windowStartedAt" END,
      "expiresAt" = CASE WHEN "ApiRateLimit"."windowStartedAt" <= ${resetBefore} THEN ${expiresAt} ELSE "ApiRateLimit"."expiresAt" END
    RETURNING "requestCount", "windowStartedAt"
  `);
  if (Math.random() < 0.02) await prisma.apiRateLimit.deleteMany({ where: { expiresAt: { lt: now } } });
  if (row.requestCount <= limit) return null;
  const retryAfter = Math.max(1, Math.ceil((row.windowStartedAt.getTime() + windowMs - now.getTime()) / 1000));
  return NextResponse.json({ error: "Too many requests. Please wait and try again." }, { status: 429, headers: { "Retry-After": String(retryAfter) } });
}
