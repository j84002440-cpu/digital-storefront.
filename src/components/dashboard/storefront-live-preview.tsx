"use client";

import Image from "next/image";
import {
  ArrowRight,
  Camera,
  Monitor,
  Music2,
  ShoppingBag,
  Smartphone,
  Video,
} from "lucide-react";
import type { CSSProperties } from "react";
import type { StorefrontDraft } from "@/data/storefront";

type StorefrontLivePreviewProps = {
  draft: StorefrontDraft;
  compact?: boolean;
};

const sampleProducts = [
  { name: "The Sunday Reset Planner", kind: "DIGITAL PLANNER", price: "$18", tone: "sage", mark: "01" },
  { name: "Studio Notes Template Kit", kind: "NOTION TEMPLATE", price: "$24", tone: "peach", mark: "02" },
  { name: "Soft Focus Wallpaper Set", kind: "WALLPAPER PACK", price: "$12", tone: "lavender", mark: "03" },
];

const socialOptions = [
  { key: "instagram" as const, label: "Instagram", Icon: Camera },
  { key: "tiktok" as const, label: "TikTok", Icon: Music2 },
  { key: "youtube" as const, label: "YouTube", Icon: Video },
];

function safeExternalUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : "";
  } catch {
    return "";
  }
}

export function StorefrontLivePreview({ draft, compact = false }: StorefrontLivePreviewProps) {
  const socials = socialOptions.flatMap(({ key, label, Icon }) => {
    const href = safeExternalUrl(draft.socialLinks[key]);
    return href ? [{ key, label, Icon, href }] : [];
  });

  const style = {
    "--store-accent": draft.brandColor,
    "--store-font": draft.typography === "serif"
      ? 'Georgia, "Times New Roman", serif'
      : "var(--font-geist-sans), Arial, sans-serif",
  } as CSSProperties;

  return (
    <div className={`store-live-preview${compact ? " is-compact" : ""}`}>
      <div className="store-preview-toolbar">
        <div className="store-preview-browser">
          <span className="store-browser-dots" aria-hidden="true"><i /><i /><i /></span>
          <span className="store-browser-address">
            digitalstorefront.com/{draft.username || "your-store"}
          </span>
        </div>
        <div className="store-preview-devices" aria-label="Storefront preview device">
          <span title="Desktop preview"><Monitor size={15} /></span>
          <span title="Mobile preview"><Smartphone size={15} /></span>
        </div>
      </div>

      <div className="store-live-canvas">
        <article
          className={`store-preview-site theme-${draft.theme} typography-${draft.typography} layout-${draft.productLayout}`}
          style={style}
          aria-label="Live storefront preview"
        >
          <header className="store-site-nav">
            <div className="store-site-brand">
              {draft.logoImage ? (
                <span className="store-site-logo-image">
                  <Image src={draft.logoImage.dataUrl} alt="" fill unoptimized sizes="34px" />
                </span>
              ) : (
                <span className="store-site-logo-mark">{draft.storeName.trim().charAt(0) || "S"}</span>
              )}
              <strong>{draft.storeName.trim() || "Your Store"}</strong>
            </div>
            <span className="store-site-nav-label">Shop <i /> About</span>
            <span className="store-site-bag" aria-label="Shopping bag">
              <ShoppingBag size={16} />
            </span>
          </header>

          <div className="store-site-hero">
            {draft.coverImage ? (
              <Image
                className="store-site-cover-image"
                src={draft.coverImage.dataUrl}
                alt="Store cover preview"
                fill
                unoptimized
                sizes="(max-width: 800px) 100vw, 760px"
              />
            ) : (
              <div className="store-site-cover-art">
                <span className="store-cover-art-sun" />
                <span className="store-cover-art-leaf store-cover-art-leaf-one" />
                <span className="store-cover-art-leaf store-cover-art-leaf-two" />
                <span className="store-cover-art-copy">MADE WITH A LITTLE MORE MEANING</span>
              </div>
            )}
          </div>

          <div className="store-site-profile">
            <span className="store-site-creator-avatar">MC</span>
            <span className="store-site-creator-copy">
              <strong>Maya Chen</strong>
              <small>Creator &amp; designer</small>
            </span>
            <span className="store-site-creator-pill">Independent creator</span>
          </div>

          <div className="store-site-intro">
            <span className="store-site-eyebrow">A LITTLE CORNER OF THE INTERNET</span>
            <h2>{draft.storeName.trim() || "Your creative corner"}</h2>
            <p>{draft.description.trim() || "Your store description will appear here. Tell visitors what you make and why you love making it."}</p>
          </div>

          <section className="store-site-products" aria-label="Featured products">
            <div className="store-site-section-heading">
              <div>
                <span className="store-site-eyebrow">THOUGHTFULLY MADE FOR YOU</span>
                <h3>Featured creations</h3>
              </div>
              <span className="store-site-browse">Browse all <ArrowRight size={13} /></span>
            </div>
            <div className="store-site-product-grid">
              {sampleProducts.map((product) => (
                <article className="store-site-product" key={product.name}>
                  <div className={`store-product-art is-${product.tone}`}>
                    <span className="store-product-art-mark">{product.mark}</span>
                    <span className="store-product-art-title">{product.name}</span>
                    <span className="store-product-art-kind">{product.kind}</span>
                  </div>
                  <div className="store-site-product-copy">
                    <span>{product.name}</span>
                    <strong>{product.price}</strong>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <footer className="store-site-footer">
            <span>Made with care by {draft.storeName.trim() || "your creator"}</span>
            <div className="store-site-socials">
              {socials.length ? socials.map(({ key, label, Icon, href }) => (
                <a key={key} href={href} target="_blank" rel="noreferrer" aria-label={label}>
                  <Icon size={14} />
                </a>
              )) : <span>Add your social links</span>}
            </div>
          </footer>
        </article>
      </div>
    </div>
  );
}
