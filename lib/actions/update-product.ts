"use server";

import { adminApi } from "@/lib/admin-api";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function updateProduct(formData: FormData) {
  const id = String(formData.get("id") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const price = Number(formData.get("price"));
  const compareAtInput = String(formData.get("compareAtPrice") ?? "").trim();
  const compareAtPrice = compareAtInput ? Number(compareAtInput) : null;
  const dealPriceInput = String(formData.get("dealPrice") ?? "").trim();
  const dealPrice = dealPriceInput ? Number(dealPriceInput) : null;
  const sku = String(formData.get("sku") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim();
  if (!id || !name || !sku || !category || !Number.isFinite(price) || price < 0) {
    throw new Error("Enter a valid name, SKU, category, and non-negative price.");
  }
  if (dealPrice !== null && (!Number.isFinite(dealPrice) || dealPrice <= 0 || dealPrice >= price)) throw new Error("Deal price must be greater than zero and lower than the regular price.");
  if (compareAtPrice !== null && (!Number.isFinite(compareAtPrice) || compareAtPrice <= price)) {
    throw new Error("Compare-at price must be greater than the selling price.");
  }

  const images = parseImages(formData.get("images"));
  const imageAlt = String(formData.get("imageAlt") ?? "").trim() || name;

  await adminApi(`/api/admin/products/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify({
      name,
      description: String(formData.get("description") ?? "").trim(),
      price,
      compareAtPrice,
      dealPrice,
      dealStartsOn: String(formData.get("dealStartsOn") ?? ""),
      dealEndsOn: String(formData.get("dealEndsOn") ?? ""),
      brand: String(formData.get("brand") ?? "").trim(),
      sku,
      stock: Number(formData.get("stock") ?? 0),
      rating: formData.get("rating") ? Number(formData.get("rating")) : null,
      category,
      images: images.map((image, index) => ({ ...image, alt: index === 0 ? imageAlt : image.alt || name })),
    }),
  });

  revalidatePath("/admin/products");
  revalidatePath("/products");
  revalidatePath("/shop");
  revalidatePath("/category");
  revalidatePath("/new-arrivals");
  revalidatePath("/");
  revalidatePath("/deals");
  redirect("/admin/products?updated=1");
}


function parseImages(value: FormDataEntryValue | null) {
  if (typeof value !== "string" || !value) return [];
  try {
    const parsed = JSON.parse(value);
    if (!Array.isArray(parsed) || parsed.length > 8) throw new Error();
    return parsed.map((image) => ({
      id: typeof image.id === "string" ? image.id : undefined,
      url: typeof image.url === "string" ? image.url : "",
      publicId: typeof image.publicId === "string" ? image.publicId : "",
      alt: typeof image.alt === "string" ? image.alt : "",
    }));
  } catch {
    throw new Error("Product images are invalid. Please remove them and upload again.");
  }
}
