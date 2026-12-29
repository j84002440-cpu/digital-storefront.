import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft, Package } from "lucide-react";
import { Suspense, type CSSProperties } from "react";
import { AddToCartButton } from "@/components/cart/add-to-cart-button";
import { CartIndicator } from "@/components/cart/cart-provider";
import { getSupabaseEnvironment, supabaseConfigurationMessage } from "@/lib/supabase/config";
import { findPublishedProduct, findPublishedStore } from "@/lib/storefront/public-store";

export const metadata: Metadata = {
  title: "Digital Product | Digital Storefront",
  description: "Discover a digital product from an independent creator.",
};

function ProductLoading() {
  return <main className="public-store-loading" role="status">Loading this digital product…</main>;
}

async function ProductPageContent({
  params,
}: {
  params: Promise<{ username: string; productSlug: string }>;
}) {
  await connection();
  if (!getSupabaseEnvironment()) {
    return <main className="public-store-unavailable">{supabaseConfigurationMessage}</main>;
  }

  const { username, productSlug } = await params;
  const store = await findPublishedStore(username);
  if (!store) notFound();
  const product = await findPublishedProduct(store.id, productSlug);
  if (!product) notFound();

  const price = new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: product.currency,
    maximumFractionDigits: 2,
  }).format(product.price);

  return (
    <main className={`public-product-detail theme-${store.theme} typography-${store.typography}`} style={{
      "--storefront-accent": store.brand_color,
      "--storefront-font": store.typography === "serif"
        ? 'Georgia, "Times New Roman", serif'
        : "var(--font-geist-sans), Arial, sans-serif",
    } as CSSProperties}>
      <header className="public-store-header">
        <Link href={`/${store.username}`} className="public-store-brand">
          <span className="public-store-logo">
            {store.logoUrl
              ? <Image src={store.logoUrl} alt="" fill unoptimized sizes="42px" />
              : store.store_name.trim().charAt(0).toUpperCase()}
          </span>
          <span>{store.store_name}</span>
        </Link>
        <div className="storefront-header-actions">
          <Link href="/cart" className="public-store-platform-link">Cart <CartIndicator /></Link>
          <Link href={`/${store.username}`} className="public-store-platform-link">Visit store</Link>
        </div>
      </header>
      <article className="public-product-detail-content">
        <Link className="public-product-back-link" href={`/${store.username}`}><ArrowLeft size={15} /> Back to {store.store_name}</Link>
        <div className="public-product-detail-grid">
          <div className="public-product-detail-cover">
            {product.coverUrl
              ? <Image src={product.coverUrl} alt={product.title} fill unoptimized sizes="(max-width: 800px) 100vw, 55vw" priority />
              : <Package size={46} aria-hidden="true" />}
          </div>
          <div className="public-product-detail-copy">
            <span>{product.category.replaceAll("-", " ")}</span>
            <h1>{product.title}</h1>
            <p>{product.description || "A digital creation made with care."}</p>
            <strong className="public-product-detail-price">{price}</strong>
            <AddToCartButton item={{
              productId: product.id,
              storeId: store.id,
              storeName: store.store_name,
              storeUsername: store.username,
              title: product.title,
              slug: product.slug,
              category: product.category,
              price: product.price,
              currency: product.currency,
              coverUrl: product.coverUrl,
            }} />
            <p className="public-product-checkout-note">Secure checkout and downloads are available through your buyer account.</p>
          </div>
        </div>
      </article>
      <footer className="public-store-footer">
        <span>© {new Date().getFullYear()} {store.store_name}</span>
        <Link href="/">Made with Digital Storefront</Link>
      </footer>
    </main>
  );
}

export default function ProductPage({ params }: { params: Promise<{ username: string; productSlug: string }> }) {
  return (
    <Suspense fallback={<ProductLoading />}>
      <ProductPageContent params={params} />
    </Suspense>
  );
}
