import { NextResponse } from "next/server";
import { currentCustomer, clearCustomerCookie } from "@/lib/customer-session";
export async function GET() {
  const customer = await currentCustomer();
  const response = NextResponse.json({ customer }, { status: customer ? 200 : 401 });
  if (!customer) clearCustomerCookie(response);
  return response;
}
