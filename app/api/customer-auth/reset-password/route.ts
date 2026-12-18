import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { hash } from "bcryptjs";
import { prisma } from "@/lib/prisma";
export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const token = typeof body.token === "string" ? body.token : "", password = typeof body.password === "string" ? body.password : "";
  if (password.length < 8 || Buffer.byteLength(password, "utf8") > 72) return NextResponse.json({ error: "Password must be between 8 and 72 characters." }, { status: 400 });
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const reset = await prisma.passwordResetToken.findFirst({ where: { tokenHash, expiresAt: { gt: new Date() } } });
  if (!reset) return NextResponse.json({ error: "This link is invalid or expired." }, { status: 400 });
  await prisma.$transaction([prisma.customer.update({ where: { id: reset.customerId }, data: { passwordHash: await hash(password, 12) } }), prisma.passwordResetToken.deleteMany({ where: { customerId: reset.customerId } }), prisma.customerSession.deleteMany({ where: { customerId: reset.customerId } })]);
  return NextResponse.json({ success: true });
}
