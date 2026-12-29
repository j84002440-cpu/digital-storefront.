import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ArrowLeft, Download, Package, ShieldCheck } from "lucide-react";
import { getSupabaseEnvironment, supabaseConfigurationMessage } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Your orders | Digital Storefront",
  description: "View your digital product orders and secure downloads.",
};

function formatPrice(amount: number) {
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 2,
  }).format(amount);
}

async function BuyerOrdersContent() {
  await connection();
  if (!getSupabaseEnvironment()) {
    return <main className="commerce-page"><p className="commerce-notice">{supabaseConfigurationMessage}</p></main>;
  }

  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError && userError.name !== "AuthSessionMissingError") {
    throw new Error("Could not verify your buyer account.", { cause: userError });
  }
  if (!user) redirect(`/login?next=${encodeURIComponent("/account/orders")}`);

  const { data: orders, error: ordersError } = await supabase
    .from("orders")
    .select("id, order_number, store_name, store_username, currency, subtotal, payment_status, created_at")
    .eq("buyer_id", user.id)
    .order("created_at", { ascending: false });
  if (ordersError) throw new Error("Could not load your orders.", { cause: ordersError });

  const orderIds = orders.map((order) => order.id);
  const { data: orderItems, error: itemsError } = orderIds.length
    ? await supabase
      .from("order_items")
      .select("id, order_id, product_title, quantity, line_total, download_file_name")
      .in("order_id", orderIds)
    : { data: [], error: null };
  if (itemsError) throw new Error("Could not load your purchased products.", { cause: itemsError });

  const itemsByOrder = new Map<string, typeof orderItems>();
  orderItems.forEach((item) => {
    const items = itemsByOrder.get(item.order_id) ?? [];
    items.push(item);
    itemsByOrder.set(item.order_id, items);
  });

  return (
    <main className="commerce-page">
      <header className="commerce-header">
        <Link href="/" className="commerce-wordmark">Digital Storefront</Link>
        <Link href="/cart" className="commerce-header-link"><ArrowLeft size={16} /> Return to store</Link>
      </header>
      <section className="commerce-content">
        <div className="commerce-title">
          <span>YOUR LIBRARY</span>
          <h1>Your orders</h1>
          <p>Your purchase history and secure digital downloads.</p>
        </div>
        {orders.length ? (
          <div className="buyer-order-list">
            {orders.map((order) => (
              <article className="buyer-order-card" key={order.id}>
                <header>
                  <div><small>ORDER {order.order_number}</small><h2>{order.store_name}</h2><time dateTime={order.created_at}>{new Date(order.created_at).toLocaleDateString()}</time></div>
                  <span className={`commerce-status is-${order.payment_status}`}>{order.payment_status}</span>
                </header>
                <ul>
                  {(itemsByOrder.get(order.id) ?? []).map((item) => (
                    <li key={item.id}>
                      <span className="buyer-order-product"><span><Package size={19} /></span><strong>{item.product_title}</strong></span>
                      <span>{formatPrice(item.line_total)}</span>
                      {order.payment_status === "paid" ? (
                        <a className="download-link" href={`/api/downloads/${order.id}/${item.id}`}><Download size={16} /> Download</a>
                      ) : (
                        <span className="download-unavailable">{order.payment_status === "pending" ? "Awaiting confirmation" : "Not available"}</span>
                      )}
                    </li>
                  ))}
                </ul>
                <footer><span>Total</span><strong>{formatPrice(order.subtotal)}</strong></footer>
                {order.payment_status === "pending" && <p className="buyer-order-note">Payment confirmation is verified by Safepay. Refresh this page in a moment if you have just paid.</p>}
              </article>
            ))}
          </div>
        ) : (
          <div className="cart-empty-state">
            <span><Package size={25} /></span>
            <h2>Your digital library is ready when you are</h2>
            <p>Complete a purchase from a creator’s published storefront and it will appear here.</p>
            <Link href="/" className="commerce-primary-button">Explore creator stores</Link>
          </div>
        )}
        <p className="commerce-security-note"><ShieldCheck size={17} /> Downloads are available only for orders confirmed as paid.</p>
      </section>
    </main>
  );
}

export default function BuyerOrdersPage() {
  return (
    <Suspense fallback={<main className="commerce-page"><p className="commerce-notice">Loading your orders…</p></main>}>
      <BuyerOrdersContent />
    </Suspense>
  );
}
