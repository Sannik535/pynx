"use server";

import { adminApi } from "@/lib/admin-api";
import { revalidatePath } from "next/cache";

export async function deleteProduct(formData: FormData) {
  const id = String(formData.get("id") ?? "").trim();
  if (!id) throw new Error("Product id is required.");
  await adminApi(`/api/admin/products/${encodeURIComponent(id)}`, { method: "DELETE" });
  revalidatePath("/admin/products");
  revalidatePath("/products");
  revalidatePath("/shop");
  revalidatePath("/category");
}
