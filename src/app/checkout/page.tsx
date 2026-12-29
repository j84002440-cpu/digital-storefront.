import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { getSupabaseEnvironment, supabaseConfigurationMessage } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Checkout | Digital Storefront",
  description: "Securely complete your digital product order.",
};

async function CheckoutContent({
  searchParams,
}: {
  searchParams: Promise<{ store?: string; cancelled?: string }>;
}) {
  await connection();
  if (!getSupabaseEnvironment()) {
    return <main className="commerce-page"><p className="commerce-notice">{supabaseConfigurationMessage}</p></main>;
  }

  const params = await searchParams;
  const storeId = params.store;
  if (!storeId || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(storeId)) {
    notFound();
  }

  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError && userError.name !== "AuthSessionMissingError") {
    throw new Error("Could not verify your buyer account.", { cause: userError });
  }
  if (!user) redirect(`/login?next=${encodeURIComponent(`/checkout?store=${storeId}`)}`);
  if (!user.email) throw new Error("Your account needs a verified email address before checkout.");

  const [{ data: profile, error: profileError }, { data: store, error: storeError }] = await Promise.all([
    supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle(),
    supabase.from("stores").select("id, store_name").eq("id", storeId).eq("is_published", true).maybeSingle(),
  ]);
  if (profileError) throw new Error("Could not load your buyer profile.", { cause: profileError });
  if (storeError) throw new Error("Could not load the selected store.", { cause: storeError });
  if (!store) notFound();
  if (!profile) throw new Error("Your profile is missing. Sign in again after applying the Supabase migrations.");

  return (
    <CheckoutForm
      storeId={store.id}
      storeName={store.store_name}
      buyerName={profile.full_name}
      buyerEmail={user.email}
      checkoutCancelled={params.cancelled === "1"}
    />
  );
}

function CheckoutLoading() {
  return <main className="commerce-page"><p className="commerce-notice">Loading secure checkout…</p></main>;
}

export default function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ store?: string; cancelled?: string }>;
}) {
  return (
    <Suspense fallback={<CheckoutLoading />}>
      <CheckoutContent searchParams={searchParams} />
    </Suspense>
  );
}
