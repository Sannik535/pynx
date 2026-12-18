import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (name.length < 2 || name.length > 100 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return NextResponse.json({ error: "Enter a valid name and email address." }, { status: 400 });
  if (password.length < 8 || Buffer.byteLength(password, "utf8") > 72) return NextResponse.json({ error: "Password must be between 8 and 72 characters." }, { status: 400 });
  if (await prisma.customer.findUnique({ where: { email } })) return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: name } });
  if (error || !data.user) return NextResponse.json({ error: error?.message ?? "Unable to create your account." }, { status: 400 });
  try {
    const customer = await prisma.customer.create({ data: { authUserId: data.user.id, email, fullName: name } });
    const supabase = await createSupabaseServerClient();
    const signedIn = await supabase.auth.signInWithPassword({ email, password });
    if (signedIn.error) throw signedIn.error;
    return NextResponse.json({ customer: { id: customer.id, name: customer.fullName, email: customer.email } }, { status: 201 });
  } catch (error) {
    await admin.auth.admin.deleteUser(data.user.id);
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to create your account." }, { status: 409 });
  }
}
