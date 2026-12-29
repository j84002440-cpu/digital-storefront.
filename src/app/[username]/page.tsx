import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { PublicStorefront } from "@/components/storefront/public-storefront";
import { getSupabaseEnvironment, supabaseConfigurationMessage } from "@/lib/supabase/config";
import { findPublishedProducts, findPublishedStore } from "@/lib/storefront/public-store";

export const metadata: Metadata = {
  title: "Creator Store | Digital Storefront",
  description: "Explore an independent creator’s digital products.",
};

function StorefrontLoading() {
  return <main className="public-store-loading" role="status">Loading this creator’s storefront…</main>;
}

async function StorePageContent({ params }: { params: Promise<{ username: string }> }) {
  await connection();
  if (!getSupabaseEnvironment()) {
    return <main className="public-store-unavailable">{supabaseConfigurationMessage}</main>;
  }

  const { username } = await params;
  const store = await findPublishedStore(username);
  if (!store) notFound();
  const products = await findPublishedProducts(store.id);

  return <PublicStorefront store={store} products={products} />;
}

export default function StorePage({ params }: { params: Promise<{ username: string }> }) {
  return (
    <Suspense fallback={<StorefrontLoading />}>
      <StorePageContent params={params} />
    </Suspense>
  );
}
