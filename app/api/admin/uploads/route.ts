import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
export const runtime = "nodejs";
export async function POST(request: Request) {
  if (!await getAdminSession()) return NextResponse.json({ error: "Sign in as an administrator to upload images." }, { status: 401 });
  const data = await request.formData().catch(() => null), file = data?.get("file");
  if (!(file instanceof File) || !file.size || file.size > 10 * 1024 * 1024 || !file.type.startsWith("image/")) return NextResponse.json({ error: "Choose an image under 10 MB." }, { status: 400 });
  const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/avif"];
  if (!allowedTypes.includes(file.type)) return NextResponse.json({ error: "Choose a JPG, PNG, WebP, or AVIF image." }, { status: 400 });
  try {
    const supabase = createSupabaseAdminClient();
    const bucket = "product-images";
    const { error: bucketError } = await supabase.storage.getBucket(bucket);
    if (bucketError) {
      const { error } = await supabase.storage.createBucket(bucket, { public: true, fileSizeLimit: "10MB", allowedMimeTypes: allowedTypes });
      if (error && !/already exists/i.test(error.message)) throw error;
    }
    const path = `products/${randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;
    const { error: uploadError } = await supabase.storage.from(bucket).upload(path, await file.arrayBuffer(), { contentType: file.type, cacheControl: "31536000", upsert: false });
    if (uploadError) throw uploadError;
    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return NextResponse.json({ url: data.publicUrl, publicId: path });
  } catch (error) {
    console.error("Supabase product image upload failed:", error);
    return NextResponse.json({ error: "Image upload failed. Check Supabase Storage and the server key." }, { status: 502 });
  }
}
