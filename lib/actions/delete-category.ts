"use server";

import { adminApi } from "@/lib/admin-api";
import { revalidatePath } from "next/cache";

export async function deleteCategory(formData: FormData) {
  const id = String(formData.get("id") ?? "").trim();
  if (!id) throw new Error("Category id is required.");
  await adminApi(`/api/admin/categories/${encodeURIComponent(id)}`, { method: "DELETE" });
  revalidatePath("/admin/categories");
  revalidatePath("/admin/products/new");
  revalidatePath("/products");
  revalidatePath("/shop");
}
