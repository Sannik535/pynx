import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createHash, randomBytes } from "node:crypto";
import { prisma } from "@/lib/prisma";

export const CUSTOMER_COOKIE = "pynx_customer_session";
export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: 60 * 60 * 24 * 30,
};
export async function customerToken() {
  return (await cookies()).get(CUSTOMER_COOKIE)?.value ?? null;
}
const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");
export async function createCustomerSession(customerId: string) {
  const token = randomBytes(32).toString("base64url");
  await prisma.customerSession.deleteMany({ where: { expiresAt: { lt: new Date() } } });
  await prisma.customerSession.create({ data: { customerId, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + sessionCookieOptions.maxAge * 1000) } });
  return token;
}
export async function currentCustomer() {
  const token = await customerToken();
  if (!token) return null;
  const session = await prisma.customerSession.findFirst({ where: { tokenHash: hashToken(token), expiresAt: { gt: new Date() } }, include: { customer: true } });
  if (!session) return null;
  const { passwordHash, ...customer } = session.customer;
  return { ...customer, name: customer.fullName };
}
export async function deleteCustomerSession() {
  const token = await customerToken();
  if (token) await prisma.customerSession.deleteMany({ where: { tokenHash: hashToken(token) } });
}
export function clearCustomerCookie(response: NextResponse) {
  response.cookies.set(CUSTOMER_COOKIE, "", { ...sessionCookieOptions, maxAge: 0 });
}
