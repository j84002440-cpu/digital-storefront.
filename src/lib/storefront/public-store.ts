import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/database.types";

type StoreRow = Database["public"]["Tables"]["stores"]["Row"];
type ProductRow = Database["public"]["Tables"]["products"]["Row"];

export type PublicStore = Pick<
  StoreRow,
  | "id"
  | "store_name"
  | "username"
  | "description"
  | "logo_path"
  | "cover_path"
  | "social_links"
  | "theme"
  | "brand_color"
  | "typography"
  | "product_layout"
> & {
  logoUrl: string | null;
  coverUrl: string | null;
};

export type PublicProduct = Pick<
  ProductRow,
  | "id"
  | "store_id"
  | "title"
  | "slug"
  | "description"
  | "category"
  | "price"
  | "currency"
  | "cover_image_path"
  | "created_at"
> & {
  coverUrl: string | null;
};

export async function findPublishedStore(username: string): Promise<PublicStore | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("stores")
    .select("id, store_name, username, description, logo_path, cover_path, social_links, theme, brand_color, typography, product_layout")
    .eq("username", username)
    .eq("is_published", true)
    .maybeSingle();

  if (error) throw new Error("Could not load this storefront.", { cause: error });
  if (!data) return null;

  return {
    ...data,
    logoUrl: data.logo_path
      ? supabase.storage.from("store-assets").getPublicUrl(data.logo_path).data.publicUrl
      : null,
    coverUrl: data.cover_path
      ? supabase.storage.from("store-assets").getPublicUrl(data.cover_path).data.publicUrl
      : null,
  };
}

export async function findPublishedProducts(storeId: string): Promise<PublicProduct[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("id, store_id, title, slug, description, category, price, currency, cover_image_path, created_at")
    .eq("store_id", storeId)
    .eq("status", "published")
    .order("created_at", { ascending: false });

  if (error) throw new Error("Could not load this store's products.", { cause: error });
  return data.map((product) => ({
    ...product,
    coverUrl: product.cover_image_path
      ? supabase.storage.from("product-covers").getPublicUrl(product.cover_image_path).data.publicUrl
      : null,
  }));
}

export async function findPublishedProduct(storeId: string, slug: string): Promise<PublicProduct | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("id, store_id, title, slug, description, category, price, currency, cover_image_path, created_at")
    .eq("store_id", storeId)
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (error) throw new Error("Could not load this product.", { cause: error });
  if (!data) return null;
  return {
    ...data,
    coverUrl: data.cover_image_path
      ? supabase.storage.from("product-covers").getPublicUrl(data.cover_image_path).data.publicUrl
      : null,
  };
}
