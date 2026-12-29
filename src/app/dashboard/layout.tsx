import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { DashboardShell, type DashboardAccount } from "@/components/dashboard/dashboard-shell";
import { getSupabaseEnvironment } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

async function AuthenticatedDashboard({ children }: { children: ReactNode }) {
  await connection();
  if (!getSupabaseEnvironment()) {
    redirect("/login?setup=required");
  }

  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError && userError.name !== "AuthSessionMissingError") {
    throw new Error("Supabase could not validate the current session.", { cause: userError });
  }
  if (!user) redirect("/login?next=%2Fdashboard");

  const [{ data: profile, error: profileError }, { data: store, error: storeError }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, avatar_url, is_platform_admin")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("stores")
      .select("id, store_name, username, description, logo_path, cover_path, social_links, theme, brand_color, typography, product_layout, is_published")
      .eq("owner_id", user.id)
      .maybeSingle(),
  ]);

  if (profileError) throw new Error("Could not load the signed-in user profile.", { cause: profileError });
  if (storeError) throw new Error("Could not load the signed-in user’s store.", { cause: storeError });
  if (!profile || !store) {
    throw new Error("The profile or store record is missing. Apply the Supabase database migration and sign in again.");
  }

  const fullName = profile.full_name.trim();
  const account: DashboardAccount = {
    userId: user.id,
    fullName: fullName || user.email || "Creator",
    email: user.email ?? "",
    avatarUrl: profile.avatar_url,
    isPlatformAdmin: profile.is_platform_admin,
    store: {
      id: store.id,
      name: store.store_name,
      username: store.username,
      description: store.description,
      logoPath: store.logo_path,
      logoUrl: store.logo_path
        ? supabase.storage.from("store-assets").getPublicUrl(store.logo_path).data.publicUrl
        : null,
      coverPath: store.cover_path,
      coverUrl: store.cover_path
        ? supabase.storage.from("store-assets").getPublicUrl(store.cover_path).data.publicUrl
        : null,
      socialLinks: store.social_links,
      theme: store.theme,
      brandColor: store.brand_color,
      typography: store.typography,
      productLayout: store.product_layout,
      isPublished: store.is_published,
    },
  };

  return <DashboardShell account={account}>{children}</DashboardShell>;
}

function DashboardLoading() {
  return (
    <div className="dashboard-auth-loading" role="status">
      <span className="auth-loading-mark" />
      <span>Loading your creator dashboard…</span>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <AuthenticatedDashboard>{children}</AuthenticatedDashboard>
    </Suspense>
  );
}
