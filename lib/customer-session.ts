import "server-only";
import { prisma } from "@/lib/prisma";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function currentCustomer() {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const customer = await prisma.customer.findUnique({ where: { authUserId: user.id } });
  if (!customer) return null;
  const { passwordHash, ...profile } = customer;
  return { ...profile, name: profile.fullName };
}

export function clearCustomerCookie(response: NextResponse) {
  response.cookies.getAll().filter(cookie => cookie.name.startsWith("sb-")).forEach(cookie => {
    response.cookies.set(cookie.name, "", { path: "/", maxAge: 0 });
  });
}
