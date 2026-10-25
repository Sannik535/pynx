import { NextResponse } from "next/server";
import { apiBaseUrl, clearCustomerCookie, customerToken } from "@/lib/customer-session";
export async function POST() {
  const token = await customerToken();
  if (token) { try { await fetch(apiBaseUrl + "/api/auth/customer/logout", { method: "POST", headers: { Authorization: `Bearer ${token}` }, cache: "no-store" }); } catch { /* Clear browser session if the API is offline. */ } }
  const response = NextResponse.json({ message: "Signed out." }); clearCustomerCookie(response); return response;
}
