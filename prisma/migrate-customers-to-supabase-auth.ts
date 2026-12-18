import { config } from "dotenv";
config({ path: ".env.local" });
config();
import { createClient } from "@supabase/supabase-js";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SECRET_KEY;
if (!url || !serviceKey || !process.env.DATABASE_URL) throw new Error("Set NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY, and DATABASE_URL first.");
const supabase = createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

async function main() {
  const customers = await prisma.customer.findMany({ where: { authUserId: null }, orderBy: { createdAt: "asc" } });
  const existingUsers = new Map<string, string>();
  for (let page = 1; ; page++) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw error;
    for (const user of data.users) if (user.email) existingUsers.set(user.email.toLowerCase(), user.id);
    if (data.users.length < 1000) break;
  }
  for (const customer of customers) {
    let authUserId = existingUsers.get(customer.email.toLowerCase());
    if (!authUserId) {
      if (!customer.passwordHash) { console.warn(`Skipping ${customer.email}: no legacy password hash; they must reset their password.`); continue; }
      const { data, error } = await supabase.auth.admin.createUser({
        email: customer.email,
        password_hash: customer.passwordHash,
        email_confirm: true,
        user_metadata: { full_name: customer.fullName },
      } as Parameters<typeof supabase.auth.admin.createUser>[0]);
      if (error || !data.user) throw new Error(`Could not import ${customer.email}: ${error?.message ?? "no user returned"}`);
      authUserId = data.user.id;
      existingUsers.set(customer.email.toLowerCase(), authUserId);
    }
    await prisma.customer.update({ where: { id: customer.id }, data: { authUserId } });
    console.log(`Imported ${customer.email}`);
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; }).finally(async () => { await prisma.$disconnect(); });
