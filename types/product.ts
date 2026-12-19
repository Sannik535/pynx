export type ProductImage = {
  id: string;
  url: string;
  alt: string | null;
  position: number;
  publicId?: string | null;
};

export type ProductVariant = {
  id: string;
  color: string | null;
  size: string | null;
  stock: number;
  sku: string;
  images: ProductImage[];
};

export type ProductWithRelations = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  compareAtPrice: number | null;
  dealPrice: number | null;
  dealStartsAt: Date | null;
  dealEndsAt: Date | null;
  brand: string | null;
  color: string | null;
  sku: string;
  stock: number;
  rating: number | null;
  createdAt: Date;
  category: { id: string; name: string; slug: string };
  images: ProductImage[];
  variants: ProductVariant[];
};
