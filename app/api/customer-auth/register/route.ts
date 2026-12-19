import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSameOriginRequest } from "@/lib/request-security";
import { enforceRateLimit } from "@/lib/rate-limit";
export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Request origin is not allowed." }, { status: 403 });
  try { const limited = await enforceRateLimit(request, "customer-register", 5, 3600000); if (limited) return limited; } catch { return NextResponse.json({ error: "Service is temporarily unavailable. Please try again." }, { status: 503 }); }
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ error: "Enter your name, email, and password." }, { status: 400 });
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (name.length < 2 || name.length > 100 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return NextResponse.json({ error: "Enter a valid name and email address." }, { status: 400 });
  if (password.length < 8 || Buffer.byteLength(password, "utf8") > 72) return NextResponse.json({ error: "Password must be between 8 and 72 characters." }, { status: 400 });
  try {
    if (await prisma.customer.findUnique({ where: { email } })) return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
  } catch {
    return NextResponse.json({ error: "Unable to create your account right now. Please try again." }, { status: 503 });
  }
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: name } });
  if (error || !data.user) {
    const alreadyExists = error?.code === "user_already_exists";
    return NextResponse.json({ error: alreadyExists ? "An account with this email already exists." : "Unable to create your account right now. Please try again." }, { status: alreadyExists ? 409 : 503 });
  }
  let createdCustomerId: string | null = null;
  try {
    const customer = await prisma.customer.create({ data: { authUserId: data.user.id, email, fullName: name } });
    createdCustomerId = customer.id;
    const supabase = await createSupabaseServerClient();
    const signedIn = await supabase.auth.signInWithPassword({ email, password });
    if (signedIn.error) throw signedIn.error;
    return NextResponse.json({ customer: { id: customer.id, name: customer.fullName, email: customer.email } }, { status: 201 });
  } catch (error) {
    if (createdCustomerId) {
      await prisma.customer.delete({ where: { id: createdCustomerId } }).catch(() => undefined);
    }
    await admin.auth.admin.deleteUser(data.user.id).catch(() => undefined);
    const isDuplicate = Boolean(error && typeof error === "object" && "code" in error && error.code === "P2002");
    return NextResponse.json(
      { error: isDuplicate ? "An account with this email already exists." : "Unable to create your account right now. Please try again." },
      { status: isDuplicate ? 409 : 502 },
    );
  }
}
