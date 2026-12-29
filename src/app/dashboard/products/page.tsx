import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { ProductManagement } from "@/components/dashboard/product-management";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Products | Digital Storefront",
  description: "Create and manage your digital product catalog.",
};

export default async function ProductsPage() {
  await connection();
  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError && userError.name !== "AuthSessionMissingError") {
    throw new Error("Supabase could not validate the current session.", { cause: userError });
  }
  if (!user) redirect("/login?next=%2Fdashboard%2Fproducts");

  const { data: store, error: storeError } = await supabase
    .from("stores")
    .select("id")
    .eq("owner_id", user.id)
    .maybeSingle();
  if (storeError) throw new Error("Could not load your store.", { cause: storeError });
  if (!store) throw new Error("Your store record is missing. Apply the Supabase database migrations and sign in again.");

  const { data: products, error: productsError } = await supabase
    .from("products")
    .select("*")
    .eq("store_id", store.id)
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });
  if (productsError) {
    throw new Error("Could not load products. Apply the Supabase products migration and refresh the page.", {
      cause: productsError,
    });
  }

  const initialProducts = products.map((product) => ({
    ...product,
    coverUrl: product.cover_image_path
      ? supabase.storage.from("product-covers").getPublicUrl(product.cover_image_path).data.publicUrl
      : null,
  }));

  return <ProductManagement initialProducts={initialProducts} storeId={store.id} ownerId={user.id} />;
}
