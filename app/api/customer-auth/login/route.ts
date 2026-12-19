import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSupabaseServerClient } from "@/lib/supabase/server";
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!email || !password) return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
  const customer = await prisma.customer.findUnique({ where: { authUserId: data.user.id } });
  if (!customer) {
    await supabase.auth.signOut();
    return NextResponse.json({ error: "Customer profile is missing. Contact support." }, { status: 403 });
  }
  return NextResponse.json({ customer: { id: customer.id, name: customer.fullName, email: customer.email } });
}
