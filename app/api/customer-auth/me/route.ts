import { NextResponse } from "next/server";
import { currentCustomer } from "@/lib/customer-session";
export async function GET() {
  const customer = await currentCustomer();
  return NextResponse.json({ customer }, { status: customer ? 200 : 401 });
}
