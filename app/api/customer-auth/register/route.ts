import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createCustomerSession, CUSTOMER_COOKIE, sessionCookieOptions } from "@/lib/customer-session";
export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (name.length < 2 || name.length > 100 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return NextResponse.json({ error: "Enter a valid name and email address." }, { status: 400 });
  if (password.length < 8 || Buffer.byteLength(password, "utf8") > 72) return NextResponse.json({ error: "Password must be between 8 and 72 characters." }, { status: 400 });
  if (await prisma.customer.findUnique({ where: { email } })) return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
  try {
    const customer = await prisma.customer.create({ data: { email, fullName: name, passwordHash: await hash(password, 12) } });
    const token = await createCustomerSession(customer.id);
    const response = NextResponse.json({ customer: { id: customer.id, name: customer.fullName, email: customer.email } }, { status: 201 });
    response.cookies.set(CUSTOMER_COOKIE, token, sessionCookieOptions);
    return response;
  } catch { return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 }); }
}
