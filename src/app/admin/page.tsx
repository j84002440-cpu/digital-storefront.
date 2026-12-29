import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { CircleDollarSign, Package, ShoppingBag, Store } from "lucide-react";
import { RecordPayoutForm } from "@/components/admin/record-payout-form";
import { createAdminClient } from "@/lib/supabase/admin";
import { getSupabaseEnvironment } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Platform admin | Digital Storefront",
  description: "Platform activity and creator payout reconciliation.",
};

function formatPrice(amount: number) {
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 2,
  }).format(amount);
}

async function AdminContent() {
  await connection();
  if (!getSupabaseEnvironment()) {
    return <main className="commerce-page"><p className="commerce-notice">Configure Supabase before opening the admin portal.</p></main>;
  }

  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError && userError.name !== "AuthSessionMissingError") {
    throw new Error("Could not verify the administrator session.", { cause: userError });
  }
  if (!user) redirect(`/login?next=${encodeURIComponent("/admin")}`);

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("is_platform_admin")
    .eq("id", user.id)
    .maybeSingle();
  if (profileError) throw new Error("Could not verify platform administrator access.", { cause: profileError });
  if (!profile?.is_platform_admin) redirect("/dashboard");

  const admin = createAdminClient();
  const [{ data: metrics, error: metricsError }, { data: pendingOrders, error: ordersError }, { data: recentPayouts, error: payoutsError }] = await Promise.all([
    admin.rpc("get_platform_admin_metrics", { p_admin_id: user.id }),
    admin
      .from("orders")
      .select("id, order_number, store_name, customer_name, subtotal, currency, paid_at")
      .eq("payment_status", "paid")
      .eq("settlement_status", "pending")
      .order("paid_at", { ascending: false })
      .limit(50),
    admin
      .from("creator_payouts")
      .select("order_id, store_owner_id, amount, payment_reference, paid_at")
      .order("paid_at", { ascending: false })
      .limit(10),
  ]);
  if (metricsError) throw new Error("Could not load platform metrics. Apply the admin and payout migration.", { cause: metricsError });
  if (ordersError) throw new Error("Could not load unsettled paid orders.", { cause: ordersError });
  if (payoutsError) throw new Error("Could not load creator payout records.", { cause: payoutsError });
  const payoutOrderIds = [...new Set((recentPayouts ?? []).map((payout) => payout.order_id))];
  const payoutCreatorIds = [...new Set((recentPayouts ?? [])
    .map((payout) => payout.store_owner_id)
    .filter((id): id is string => id !== null))];
  const [{ data: payoutOrders, error: payoutOrdersError }, { data: payoutCreators, error: payoutCreatorsError }] = await Promise.all([
    payoutOrderIds.length
      ? admin.from("orders").select("id, order_number").in("id", payoutOrderIds)
      : Promise.resolve({ data: [], error: null }),
    payoutCreatorIds.length
      ? admin.from("profiles").select("id, full_name").in("id", payoutCreatorIds)
      : Promise.resolve({ data: [], error: null }),
  ]);
  if (payoutOrdersError) throw new Error("Could not load payout order details.", { cause: payoutOrdersError });
  if (payoutCreatorsError) throw new Error("Could not load payout creator details.", { cause: payoutCreatorsError });
  const orderNumberById = new Map((payoutOrders ?? []).map((order) => [order.id, order.order_number]));
  const creatorNameById = new Map((payoutCreators ?? []).map((creator) => [creator.id, creator.full_name]));
  const summary = metrics?.[0];

  return (
    <main className="admin-page">
      <header className="admin-header">
        <div><span>PLATFORM OPERATIONS</span><h1>Admin portal</h1><p>Monitor platform activity and reconcile creator transfers.</p></div>
        <Link href="/dashboard">Creator dashboard</Link>
      </header>
      <section className="admin-metrics-grid" aria-label="Platform metrics">
        <article><span><Store size={17} /> Published creator stores</span><strong>{summary?.total_stores ?? 0}</strong></article>
        <article><span><Package size={17} /> Digital products</span><strong>{summary?.total_products ?? 0}</strong></article>
        <article><span><ShoppingBag size={17} /> Paid orders</span><strong>{summary?.paid_orders ?? 0}</strong><small>{summary?.total_orders ?? 0} total orders</small></article>
        <article><span><CircleDollarSign size={17} /> Gross paid volume</span><strong>{formatPrice(summary?.gross_paid_volume ?? 0)}</strong><small>Not platform revenue or creator net earnings.</small></article>
      </section>
      <section className="admin-panel">
        <header><div><span>MANUAL RECONCILIATION</span><h2>Creator settlements</h2><p>Record only transfers already sent. This portal does not calculate a commission or initiate bank payments.</p></div><strong>{summary?.pending_settlements ?? 0} pending</strong></header>
        {pendingOrders?.length ? (
          <div className="admin-settlement-list">
            {pendingOrders.map((order) => (
              <article className="admin-settlement-card" key={order.id}>
                <div className="admin-settlement-details">
                  <span>{order.order_number} · {order.store_name}</span>
                  <strong>{order.customer_name}</strong>
                  <small>Gross order {formatPrice(order.subtotal)} · paid {order.paid_at ? new Date(order.paid_at).toLocaleDateString() : "date unavailable"}</small>
                </div>
                <RecordPayoutForm orderId={order.id} maxAmount={order.subtotal} />
              </article>
            ))}
          </div>
        ) : (
          <p className="admin-empty-state">No paid orders are awaiting settlement.</p>
        )}
      </section>
      <section className="admin-panel">
        <header><div><span>SETTLEMENT HISTORY</span><h2>Recently recorded payouts</h2></div></header>
        {recentPayouts?.length ? (
          <div className="commerce-table-wrap"><table className="commerce-table">
            <thead><tr><th>Order</th><th>Creator account</th><th>Amount actually sent</th><th>Transfer reference</th><th>Paid</th></tr></thead>
            <tbody>{recentPayouts.map((payout) => (
              <tr key={payout.order_id}>
                <td>{orderNumberById.get(payout.order_id) ?? payout.order_id.slice(0, 8)}</td>
                <td>{payout.store_owner_id ? creatorNameById.get(payout.store_owner_id) ?? "Creator" : "Account removed"}</td>
                <td>{formatPrice(payout.amount)}</td>
                <td>{payout.payment_reference}</td>
                <td>{new Date(payout.paid_at).toLocaleDateString()}</td>
              </tr>
            ))}</tbody>
          </table></div>
        ) : <p className="admin-empty-state">Creator settlement records will appear here.</p>}
      </section>
    </main>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<main className="admin-page"><p>Loading platform operations…</p></main>}>
      <AdminContent />
    </Suspense>
  );
}
