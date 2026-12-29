import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Camera, Music2, Package, Video } from "lucide-react";
import type { CSSProperties } from "react";
import { CartIndicator } from "@/components/cart/cart-provider";
import type { PublicProduct, PublicStore } from "@/lib/storefront/public-store";

const socialFields = [
  { key: "instagram" as const, label: "Instagram", Icon: Camera },
  { key: "tiktok" as const, label: "TikTok", Icon: Music2 },
  { key: "youtube" as const, label: "YouTube", Icon: Video },
];

const categoryLabels: Record<PublicProduct["category"], string> = {
  "ebooks-guides": "E-books & guides",
  templates: "Templates",
  wallpapers: "Wallpapers",
  "digital-planners": "Digital planners",
  "design-resources": "Design resources",
  "online-courses": "Online courses",
};

function validSocialUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

function priceLabel(price: number, currency: string) {
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(price);
}

export function PublicStorefront({
  store,
  products,
}: {
  store: PublicStore;
  products: PublicProduct[];
}) {
  const style = {
    "--storefront-accent": store.brand_color,
    "--storefront-font": store.typography === "serif"
      ? 'Georgia, "Times New Roman", serif'
      : "var(--font-geist-sans), Arial, sans-serif",
  } as CSSProperties;
  const socialLinks = socialFields.flatMap(({ key, label, Icon }) => {
    const href = validSocialUrl(store.social_links[key]);
    return href ? [{ key, label, Icon, href }] : [];
  });

  return (
    <main className={`public-storefront theme-${store.theme} typography-${store.typography}`} style={style}>
      <header className="public-store-header">
        <Link href={`/${store.username}`} className="public-store-brand" aria-label={`${store.store_name} home`}>
          <span className="public-store-logo">
            {store.logoUrl
              ? <Image src={store.logoUrl} alt="" fill unoptimized sizes="42px" />
              : store.store_name.trim().charAt(0).toUpperCase()}
          </span>
          <span>{store.store_name}</span>
        </Link>
        <nav aria-label="Store navigation">
          <a href="#products">Shop</a>
          <a href="#about">About</a>
        </nav>
        <Link href="/cart" className="public-store-platform-link">Cart <CartIndicator /></Link>
      </header>

      <section className="public-store-hero" aria-label={`${store.store_name} storefront`}>
        {store.coverUrl
          ? <Image src={store.coverUrl} alt="" fill unoptimized sizes="100vw" priority />
          : <span className="public-store-hero-art" aria-hidden="true"><i /><i /><i /></span>}
        <div className="public-store-hero-copy">
          <span>INDEPENDENT CREATOR</span>
          <h1>{store.store_name}</h1>
          <p>{store.description}</p>
          <a className="public-store-hero-button" href="#products">Explore the collection <ArrowRight size={15} /></a>
        </div>
      </section>

      <section className="public-store-products" id="products">
        <div className="public-store-section-heading">
          <div>
            <span>MADE TO INSPIRE</span>
            <h2>Thoughtful digital goods</h2>
          </div>
          <p>{products.length} {products.length === 1 ? "creation" : "creations"}</p>
        </div>
        {products.length ? (
          <div className={`public-product-grid layout-${store.product_layout}`}>
            {products.map((product) => (
              <Link className="public-product-card" href={`/${store.username}/${product.slug}`} key={product.id}>
                <span className="public-product-image">
                  {product.coverUrl
                    ? <Image src={product.coverUrl} alt="" fill unoptimized sizes="(max-width: 640px) 90vw, (max-width: 1000px) 45vw, 30vw" />
                    : <Package size={30} aria-hidden="true" />}
                </span>
                <span className="public-product-copy">
                  <small>{categoryLabels[product.category]}</small>
                  <strong>{product.title}</strong>
                  <span>{product.description || "A digital creation made with care."}</span>
                  <b>{priceLabel(product.price, product.currency)} <i aria-hidden="true"><ArrowRight size={15} /></i></b>
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="public-store-empty">
            <Package size={23} />
            <h3>New creations are on their way</h3>
            <p>Check back soon to explore this creator’s digital collection.</p>
          </div>
        )}
      </section>

      <section className="public-store-about" id="about">
        <span className="public-store-about-mark">{store.store_name.trim().charAt(0).toUpperCase()}</span>
        <div>
          <span>THE CREATOR BEHIND THE STORE</span>
          <h2>{store.store_name}</h2>
          <p>{store.description}</p>
        </div>
        {socialLinks.length > 0 && (
          <nav aria-label="Creator social links">
            {socialLinks.map(({ key, label, Icon, href }) => (
              <a key={key} href={href} target="_blank" rel="noreferrer" aria-label={label}><Icon size={17} /></a>
            ))}
          </nav>
        )}
      </section>

      <footer className="public-store-footer">
        <span>© {new Date().getFullYear()} {store.store_name}</span>
        <Link href="/">Made with Digital Storefront</Link>
      </footer>
    </main>
  );
}
