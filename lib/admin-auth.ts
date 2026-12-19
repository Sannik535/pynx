import { cookies } from "next/headers";
import { jwtVerify, SignJWT } from "jose";

const COOKIE_NAME = "admin_session";

function getSecret() {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) throw new Error("ADMIN_SESSION_SECRET is not configured.");
  if (Buffer.byteLength(secret, "utf8") < 32) throw new Error("ADMIN_SESSION_SECRET must contain at least 32 characters.");
  return new TextEncoder().encode(secret);
}

export async function createAdminSession(adminId: string) {
  if (!adminId) throw new Error("Cannot create an administrator session without an account ID.");
  return new SignJWT({
    adminId,
  })
    .setProtectedHeader({
      alg: "HS256",
    })
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(getSecret());
}

export const adminSessionCookie = {
  name: COOKIE_NAME,
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: 60 * 60 * 8,
};

export async function getAdminSessionToken() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getSecret(), { algorithms: ["HS256"] });
    return typeof payload.adminId === "string" && payload.adminId.length > 0 ? token : null;
  } catch {
    return null;
  }
}

export async function getAdminSession() {
  const token = await getAdminSessionToken();
  if (!token) return null;

  const { payload } = await jwtVerify(token, getSecret(), { algorithms: ["HS256"] });
  return typeof payload.adminId === "string" && payload.adminId ? { adminId: payload.adminId } : null;
}

export async function clearAdminSession() {
  const cookieStore = await cookies();

  cookieStore.delete(COOKIE_NAME);
}
