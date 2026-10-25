import { NextResponse } from "next/server";
import { adminApi } from "@/lib/admin-api";

export async function POST(request: Request) {
  let incoming: FormData;
  try { incoming = await request.formData(); }
  catch { return NextResponse.json({ error: "Choose an image to upload." }, { status: 400 }); }

  const file = incoming.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "Choose an image to upload." }, { status: 400 });
  }

  const upload = new FormData();
  upload.append("file", file, file.name);
  try {
    return NextResponse.json(await adminApi<{ url: string; publicId: string }>("/api/admin/uploads", {
      method: "POST",
      body: upload,
    }));
  } catch (error) {
    return NextResponse.json({
      error: error instanceof Error ? error.message : "Image upload failed.",
    }, { status: 502 });
  }
}