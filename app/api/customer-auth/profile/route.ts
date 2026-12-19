import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { currentCustomer } from "@/lib/customer-session";
import { isSameOriginRequest } from "@/lib/request-security";
export async function PUT(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Request origin is not allowed." }, { status: 403 });
  const customer = await currentCustomer();
  if (!customer) return NextResponse.json({ error: "Please sign in to continue." }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ error: "Complete each delivery address field with valid details." }, { status: 400 });
  const name = String(body.name ?? "").trim(), phone = String(body.phone ?? "").trim(), address = String(body.address ?? "").trim(), city = String(body.city ?? "").trim(), state = String(body.state ?? "").trim(), postalCode = String(body.postalCode ?? "").trim();
  if (name.length < 2 || name.length > 100 || phone.replace(/\D/g, "").length < 10 || phone.replace(/\D/g, "").length > 15 || !address || address.length > 300 || !city || city.length > 100 || !state || state.length > 100 || !postalCode || postalCode.length > 20) return NextResponse.json({ error: "Complete each delivery address field with valid details." }, { status: 400 });
  const updated = await prisma.customer.update({ where: { id: customer.id }, data: { fullName: name, phone, address, city, state, postalCode } });
  return NextResponse.json({ id: updated.id, name: updated.fullName, email: updated.email, phone: updated.phone, address: updated.address, city: updated.city, state: updated.state, postalCode: updated.postalCode });
}
