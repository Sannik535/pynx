import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export const CUSTOMER_COOKIE = "pynx_customer_session";
export const apiBaseUrl = (process.env.PYNX_API_URL ?? "http://localhost:8080").replace(/\/$/, "");
export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: 60 * 60 * 24 * 30,
};
export async function customerToken() {
  return (await cookies()).get(CUSTOMER_COOKIE)?.value ?? null;
}
export function clearCustomerCookie(response: NextResponse) {
  response.cookies.set(CUSTOMER_COOKIE, "", { ...sessionCookieOptions, maxAge: 0 });
}
