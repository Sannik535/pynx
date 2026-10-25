"use server";

import { adminApi } from "@/lib/admin-api";
import { revalidatePath } from "next/cache";

export async function createCategory(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  if (!name) throw new Error("Category name is required.");
  await adminApi("/api/admin/categories", {
    method: "POST",
    body: JSON.stringify({
      name,
      description: String(formData.get("description") ?? "").trim(),
    }),
  });
  revalidatePath("/admin/categories");
  revalidatePath("/admin/products/new");
  revalidatePath("/products");
  revalidatePath("/shop");
}
