import type { ProductWithRelations } from "@/types/product";

const apiBaseUrl = (process.env.PYNX_API_URL ?? "http://localhost:8080").replace(/\/$/, "");

async function apiGet<T>(path: string): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`PYNX API returned ${response.status} for ${path}. Start the Spring Boot API and check PYNX_API_URL.`);
  }
  return response.json() as Promise<T>;
}

function reviveProduct(product: ProductWithRelations): ProductWithRelations {
  return { ...product, createdAt: new Date(product.createdAt) };
}

export async function getAllProducts() {
  const products = await apiGet<ProductWithRelations[]>("/api/products");
  return products.map(reviveProduct);
}

export async function getProductBySlug(slug: string) {
  try {
    const product = await apiGet<ProductWithRelations>(`/api/products/${encodeURIComponent(slug)}`);
    return reviveProduct(product);
  } catch (error) {
    if (error instanceof Error && error.message.includes("returned 404")) return null;
    throw error;
  }
}

export async function getCategories() {
  return apiGet<Array<{ id: string; name: string; slug: string; description: string | null; image: string | null }>>("/api/categories");
}
