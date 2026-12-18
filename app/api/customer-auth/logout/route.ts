import { NextResponse } from "next/server";
import { clearCustomerCookie, deleteCustomerSession } from "@/lib/customer-session";
export async function POST() { await deleteCustomerSession(); const response = NextResponse.json({ success: true }); clearCustomerCookie(response); return response; }
