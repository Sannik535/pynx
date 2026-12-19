import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSameOriginRequest } from "@/lib/request-security";
export const runtime = "nodejs";

function hasExpectedImageSignature(bytes: Uint8Array, type: string) {
  if (type === "image/jpeg") return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (type === "image/png") return bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 && bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a;
  if (type === "image/webp") return bytes.length >= 12 && String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
  if (type === "image/avif") {
    if (bytes.length < 16 || String.fromCharCode(...bytes.slice(4, 8)) !== "ftyp") return false;
    for (let offset = 8; offset + 4 <= Math.min(bytes.length, 64); offset += 4) {
      if (/^(avif|avis)$/.test(String.fromCharCode(...bytes.slice(offset, offset + 4)))) return true;
    }
    return false;
  }
  return false;
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Request origin is not allowed." }, { status: 403 });
  if (!await getAdminSession()) return NextResponse.json({ error: "Sign in as an administrator to upload images." }, { status: 401 });
  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > 11 * 1024 * 1024) return NextResponse.json({ error: "Choose an image under 10 MB." }, { status: 413 });
  const data = await request.formData().catch(() => null), file = data?.get("file");
  if (!(file instanceof File) || !file.size || file.size > 10 * 1024 * 1024 || !file.type.startsWith("image/")) return NextResponse.json({ error: "Choose an image under 10 MB." }, { status: 400 });
  const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/avif"];
  if (!allowedTypes.includes(file.type)) return NextResponse.json({ error: "Choose a JPG, PNG, WebP, or AVIF image." }, { status: 400 });
  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!hasExpectedImageSignature(bytes, file.type)) return NextResponse.json({ error: "The selected file does not match its image type." }, { status: 400 });
    const supabase = createSupabaseAdminClient();
    const bucket = "product-images";
    const { error: bucketError } = await supabase.storage.getBucket(bucket);
    if (bucketError) {
      const { error } = await supabase.storage.createBucket(bucket, { public: true, fileSizeLimit: "10MB", allowedMimeTypes: allowedTypes });
      if (error && !/already exists/i.test(error.message)) throw error;
    }
    const extension = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif" }[file.type] ?? "img";
    const path = `products/${randomUUID()}.${extension}`;
    const { error: uploadError } = await supabase.storage.from(bucket).upload(path, bytes, { contentType: file.type, cacheControl: "31536000", upsert: false });
    if (uploadError) throw uploadError;
    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return NextResponse.json({ url: data.publicUrl, publicId: path });
  } catch (error) {
    console.error("Supabase product image upload failed:", error);
    return NextResponse.json({ error: "Image upload failed. Check Supabase Storage and the server key." }, { status: 502 });
  }
}
