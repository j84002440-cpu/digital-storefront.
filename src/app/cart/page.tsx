"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Package, ShieldCheck, Trash2 } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";

function formatPrice(amount: number) {
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 2,
  }).format(amount);
}

export default function CartPage() {
  const { items, storageError, removeItem } = useCart();
  const stores = new Map<string, typeof items>();
  items.forEach((item) => {
    const group = stores.get(item.storeId) ?? [];
    group.push(item);
    stores.set(item.storeId, group);
  });

  return (
    <main className="commerce-page">
      <header className="commerce-header">
        <Link href="/" className="commerce-wordmark">Digital Storefront</Link>
        <Link href="/" className="commerce-header-link"><ArrowLeft size={16} /> Continue shopping</Link>
      </header>
      <section className="commerce-content">
        <div className="commerce-title">
          <span>YOUR SELECTION</span>
          <h1>Your cart</h1>
          <p>Review your digital products before secure checkout.</p>
        </div>
        {storageError && <p className="commerce-notice" role="status">{storageError}</p>}
        {stores.size ? (
          <div className="cart-store-list">
            {[...stores.entries()].map(([storeId, storeItems]) => {
              const subtotal = storeItems.reduce((sum, item) => sum + item.price, 0);
              return (
                <section className="cart-store-card" key={storeId}>
                  <header>
                    <div><small>CREATOR STORE</small><h2>{storeItems[0].storeName}</h2></div>
                    <Link href={`/${storeItems[0].storeUsername}`}>Visit store</Link>
                  </header>
                  <ul className="cart-items">
                    {storeItems.map((item) => (
                      <li className="cart-item" key={item.productId}>
                        <span className="cart-item-art">{item.coverUrl ? <Image src={item.coverUrl} alt="" fill unoptimized sizes="64px" /> : <Package size={21} />}</span>
                        <span className="cart-item-info"><strong>{item.title}</strong><small>{item.category.replaceAll("-", " ")}</small></span>
                        <strong className="cart-item-price">{formatPrice(item.price)}</strong>
                        <button type="button" className="cart-remove-button" aria-label={`Remove ${item.title}`} onClick={() => removeItem(item.productId)}><Trash2 size={17} /></button>
                      </li>
                    ))}
                  </ul>
                  <footer>
                    <span>Subtotal <strong>{formatPrice(subtotal)}</strong></span>
                    <Link href={`/checkout?store=${encodeURIComponent(storeId)}`} className="commerce-primary-button">
                      Checkout this store
                    </Link>
                  </footer>
                </section>
              );
            })}
          </div>
        ) : (
          <div className="cart-empty-state">
            <span><Package size={25} /></span>
            <h2>Your cart is waiting for a little inspiration</h2>
            <p>Explore creator stores and add a digital product to get started.</p>
            <Link href="/" className="commerce-primary-button">Explore Digital Storefront</Link>
          </div>
        )}
        <p className="commerce-security-note"><ShieldCheck size={17} /> Secure payments are processed by Safepay. Your download is available after payment confirmation.</p>
      </section>
    </main>
  );
}
