import { NextResponse } from "next/server";
import { compare } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createCustomerSession, CUSTOMER_COOKIE, sessionCookieOptions } from "@/lib/customer-session";
export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!email || !password) return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
  const customer = await prisma.customer.findUnique({ where: { email } });
  if (!customer || !(await compare(password, customer.passwordHash))) return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
  const token = await createCustomerSession(customer.id);
  const response = NextResponse.json({ customer: { id: customer.id, name: customer.fullName, email: customer.email } });
  response.cookies.set(CUSTOMER_COOKIE, token, sessionCookieOptions);
  return response;
}
