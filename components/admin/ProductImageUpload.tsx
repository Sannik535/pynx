"use client";
import Image from "next/image";
import { type ChangeEvent, useState } from "react";
type ProductImage = { id?: string; url: string; publicId?: string | null; alt?: string | null };
type UploadResponse = { url: string; publicId: string };
const MAX_IMAGES = 8;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
export default function ProductImageUpload({ initialImages = [] }: { initialImages?: ProductImage[] }) {
 const [images, setImages] = useState<ProductImage[]>(initialImages.map((image) => ({ ...image })));
 const [uploading, setUploading] = useState(false); const [error, setError] = useState(""); const [message, setMessage] = useState("");
 async function uploadImages(event: ChangeEvent<HTMLInputElement>) {
  const input = event.currentTarget; const files = Array.from(input.files ?? []); if (!files.length) return;
  if (images.length + files.length > MAX_IMAGES) { setError(`A product can have up to ${MAX_IMAGES} images.`); input.value = ""; return; }
  const invalid = files.find((file) => !ACCEPTED_TYPES.includes(file.type) || file.size > 10 * 1024 * 1024);
  if (invalid) { setError(!ACCEPTED_TYPES.includes(invalid.type) ? "Choose JPG, PNG, WebP, or AVIF images." : "Each image must be 10 MB or smaller."); input.value = ""; return; }
  setError(""); setMessage(""); setUploading(true);
  const uploaded: ProductImage[] = [];
  try { for (const file of files) {
   const formData = new FormData(); formData.append("file", file); const response = await fetch("/api/admin/uploads", { method: "POST", body: formData });
   const result = await response.json() as UploadResponse | { error?: string; detail?: string };
   if (!response.ok || !("url" in result) || typeof result.url !== "string") throw new Error("error" in result ? result.error : "detail" in result ? result.detail : "Image upload failed.");
   uploaded.push({ url: result.url, publicId: result.publicId, alt: file.name.replace(/\.[^.]+$/, "") });
  } setImages((current) => [...current, ...uploaded]); setMessage(`${uploaded.length} image${uploaded.length === 1 ? "" : "s"} uploaded. Save the product to keep them.`);
  } catch (reason) { if (uploaded.length) setImages((current) => [...current, ...uploaded]); setError(`${uploaded.length ? `${uploaded.length} image${uploaded.length === 1 ? "" : "s"} uploaded. ` : ""}${reason instanceof Error ? reason.message : "Image upload failed. Please try again."}`); } finally { setUploading(false); input.value = ""; }
 }
 function moveImage(index: number, offset: -1 | 1) { setImages((current) => { const next = [...current]; const target = index + offset; if (target < 0 || target >= next.length) return current; [next[index], next[target]] = [next[target], next[index]]; return next; }); }
 return <section className="space-y-3"><label htmlFor="product-image-files" className="block text-sm font-medium text-gray-700">Product photos</label>
  <input type="hidden" name="images" value={JSON.stringify(images)} />
  <input id="product-image-files" type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif" onChange={uploadImages} disabled={uploading || images.length >= MAX_IMAGES} className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 file:mr-4 file:rounded-md file:border-0 file:bg-gray-100 file:px-3 file:py-2 file:text-sm file:font-medium file:text-gray-800 hover:file:bg-gray-200 disabled:opacity-60" />
  <p className="text-xs text-gray-500">JPG, PNG, WebP, or AVIF; up to 10 MB each; {images.length}/{MAX_IMAGES}. First photo is the cover.</p>
  {uploading && <p role="status" className="text-sm text-gray-600">Uploading photos...</p>}{message && <p role="status" className="text-sm text-green-700">{message}</p>}{error && <p role="alert" className="text-sm text-red-700">{error}</p>}
  {!!images.length && <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{images.map((image, index) => <div key={image.id ?? image.publicId ?? image.url} className="rounded-lg border border-gray-200 p-2"><Image src={image.url} alt={image.alt ?? "Product photo"} width={600} height={600} unoptimized className="aspect-square w-full rounded-md bg-gray-100 object-contain" /><div className="mt-2 flex items-center justify-between gap-1 text-xs"><span className="font-medium text-gray-700">{index === 0 ? "Cover" : `Photo ${index + 1}`}</span><div className="flex gap-1"><button type="button" disabled={index === 0} onClick={() => moveImage(index, -1)} aria-label="Move photo earlier" className="rounded border px-2 py-1 disabled:opacity-40">Up</button><button type="button" disabled={index === images.length - 1} onClick={() => moveImage(index, 1)} aria-label="Move photo later" className="rounded border px-2 py-1 disabled:opacity-40">Down</button><button type="button" onClick={() => setImages((current) => current.filter((_, itemIndex) => itemIndex !== index))} aria-label="Remove photo" className="rounded border px-2 py-1 text-red-700">Remove</button></div></div></div>)}</div>}
 </section>;
}
