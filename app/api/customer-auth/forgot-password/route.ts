import { NextResponse } from "next/server";
import { createHash, randomBytes } from "node:crypto";
import { prisma } from "@/lib/prisma";
export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!email) return NextResponse.json({ error: "Enter your email address." }, { status: 400 });
  const customer = await prisma.customer.findUnique({ where: { email } });
  if (customer) {
    const token = randomBytes(32).toString("base64url");
    await prisma.passwordResetToken.deleteMany({ where: { customerId: customer.id } });
    await prisma.passwordResetToken.create({ data: { customerId: customer.id, tokenHash: createHash("sha256").update(token).digest("hex"), expiresAt: new Date(Date.now() + 30 * 60 * 1000) } });
    const base = process.env.APP_PUBLIC_URL?.replace(/\/$/, "");
    const key = process.env.RESEND_API_KEY;
    if (!base || !key || !process.env.MAIL_FROM) return NextResponse.json({ error: "Password recovery email is not configured." }, { status: 503 });
    const response = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, body: JSON.stringify({ from: process.env.MAIL_FROM, to: [email], subject: "Reset your PYNX password", text: `Use this link within 30 minutes to reset your password: ${base}/account/reset-password?token=${encodeURIComponent(token)}` }) });
    if (!response.ok) return NextResponse.json({ error: "Password recovery email could not be sent." }, { status: 502 });
  }
  return NextResponse.json({ success: true });
}
