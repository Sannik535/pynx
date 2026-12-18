import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
export const runtime = "nodejs";
export async function POST(request: Request) {
  if (!await getAdminSession()) return NextResponse.json({ error: "Sign in as an administrator to upload images." }, { status: 401 });
  const data = await request.formData().catch(() => null), file = data?.get("file");
  if (!(file instanceof File) || !file.size || file.size > 10 * 1024 * 1024 || !file.type.startsWith("image/")) return NextResponse.json({ error: "Choose an image under 10 MB." }, { status: 400 });
  const cloud = process.env.CLOUDINARY_CLOUD_NAME, key = process.env.CLOUDINARY_API_KEY, secret = process.env.CLOUDINARY_API_SECRET;
  if (!cloud || !key || !secret) return NextResponse.json({ error: "Image storage is not configured." }, { status: 503 });
  const timestamp = Math.floor(Date.now() / 1000).toString(), signature = createHash("sha1").update(`timestamp=${timestamp}${secret}`).digest("hex");
  const payload = new FormData(); payload.append("file", file); payload.append("api_key", key); payload.append("timestamp", timestamp); payload.append("signature", signature);
  const response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloud)}/image/upload`, { method: "POST", body: payload });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) return NextResponse.json({ error: "Image upload failed." }, { status: 502 });
  return NextResponse.json({ url: result.secure_url, publicId: result.public_id });
}
