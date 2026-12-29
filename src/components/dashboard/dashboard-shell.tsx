"use client";

import {
  BarChart3,
  Bell,
  ChevronDown,
  CircleHelp,
  ShieldCheck,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Percent,
  Settings,
  ShoppingCart,
  Store,
  Tags,
  Users,
  UserRound,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useState, type ReactNode } from "react";
import { Logo } from "@/components/ui/logo";
import { NavigationLink } from "@/components/ui/navigation-link";
import { createClient as createSupabaseClient } from "@/lib/supabase/client";

export type DashboardAccount = {
  userId: string;
  fullName: string;
  email: string;
  avatarUrl: string | null;
  isPlatformAdmin: boolean;
  store: {
    id: string;
    name: string;
    username: string;
    description: string;
    logoPath: string | null;
    logoUrl: string | null;
    coverPath: string | null;
    coverUrl: string | null;
    socialLinks: {
      instagram: string;
      tiktok: string;
      youtube: string;
    };
    theme: "botanical" | "editorial" | "studio";
    brandColor: string;
    typography: "sans" | "serif";
    productLayout: "grid" | "list";
    isPublished: boolean;
  };
};

const DashboardAccountContext = createContext<DashboardAccount | null>(null);

export function useDashboardAccount() {
  const account = useContext(DashboardAccountContext);
  if (!account) throw new Error("Dashboard account context is missing.");
  return account;
}

function initials(value: string) {
  return value
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase() || "DS";
}

type DashboardNavigationItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
};

const navigationGroups: { label: string; items: DashboardNavigationItem[] }[] = [
  {
    label: "Workspace",
    items: [
      { label: "Overview", href: "/dashboard#overview", icon: LayoutDashboard },
      { label: "My Store", href: "/dashboard/store", icon: Store },
      { label: "Products", href: "/dashboard/products", icon: Package },
      { label: "Categories", href: "/dashboard#category-summary", icon: Tags },
      { label: "Orders", href: "/dashboard/orders", icon: ShoppingCart },
      { label: "Customers", href: "/dashboard#customer-summary", icon: Users },
      { label: "Analytics", href: "/dashboard#sales-analytics", icon: BarChart3 },
      { label: "Discounts", href: "/dashboard#discounts", icon: Percent },
    ],
  },
  {
    label: "Settings",
    items: [
      { label: "Store settings", href: "/dashboard#store-settings", icon: Settings },
      { label: "Profile settings", href: "/dashboard#profile-settings", icon: UserRound },
    ],
  },
];

function Sidebar({
  onNavigate,
  activePage,
  account,
  onSignOut,
  signingOut,
  signOutError,
}: {
  onNavigate: () => void;
  activePage: "overview" | "store" | "products" | "orders";
  account: DashboardAccount;
  onSignOut: () => void;
  signingOut: boolean;
  signOutError: string;
}) {
  return (
    <aside className="dashboard-sidebar" id="dashboard-sidebar">
      <Link href="/" className="dashboard-brand" onClick={onNavigate}>
        <Logo inverse />
      </Link>

      <Link href="/dashboard/store" className="dashboard-store-switcher" onClick={onNavigate}>
        <span className="dashboard-store-avatar">{initials(account.store.name)}</span>
        <span className="dashboard-store-copy">
          <strong>{account.store.name}</strong>
          <small>Your storefront</small>
        </span>
        <ChevronDown size={15} />
      </Link>

      <nav className="dashboard-nav" aria-label="Dashboard navigation">
        {navigationGroups.map((group) => (
          <div className="dashboard-nav-group" key={group.label}>
            <p className="dashboard-nav-label">{group.label}</p>
            {group.items.map(({ label, href, icon: Icon, badge }) => (
              <NavigationLink
                className="dashboard-nav-link"
                variant="sidebar"
                active={label === (
                  activePage === "store" ? "My Store"
                    : activePage === "products" ? "Products"
                      : activePage === "orders" ? "Orders" : "Overview"
                )}
                href={href}
                key={label}
                icon={Icon}
                badge={badge}
                onClick={onNavigate}
              >
                {label}
              </NavigationLink>
            ))}
          </div>
        ))}
      </nav>

      <div className="dashboard-sidebar-bottom">
        {account.isPlatformAdmin && (
          <NavigationLink className="dashboard-nav-link" variant="sidebar" href="/admin" icon={ShieldCheck} onClick={onNavigate}>
            Platform admin
          </NavigationLink>
        )}
        <NavigationLink className="dashboard-nav-link" variant="sidebar" href="/dashboard#help" icon={CircleHelp} onClick={onNavigate}>
          Help & support
        </NavigationLink>
        <div id="profile" className="dashboard-profile">
          <div className="dashboard-profile-avatar">{initials(account.fullName)}</div>
          <div className="dashboard-profile-copy">
            <strong>{account.fullName}</strong>
            <small>{account.email}</small>
          </div>
          <span className="dashboard-icon-button" aria-hidden="true">
            <ChevronDown size={15} />
          </span>
        </div>
        <button
          className="dashboard-logout-link"
          type="button"
          onClick={onSignOut}
          disabled={signingOut}
          aria-label={signingOut ? "Signing out" : "Sign out"}
        >
          <LogOut size={16} />
          <span>{signingOut ? "Signing out…" : "Sign out"}</span>
        </button>
        {signOutError && <p className="dashboard-signout-error" role="alert">{signOutError}</p>}
      </div>
    </aside>
  );
}

export function DashboardShell({
  children,
  account,
}: {
  children: ReactNode;
  account: DashboardAccount;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState("");
  const pathname = usePathname();
  const router = useRouter();
  const activePage = pathname.startsWith("/dashboard/store")
    ? "store"
    : pathname.startsWith("/dashboard/products")
      ? "products"
      : pathname.startsWith("/dashboard/orders")
        ? "orders"
        : "overview";

  async function handleSignOut() {
    setSigningOut(true);
    setSignOutError("");
    try {
      const supabase = createSupabaseClient();
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      router.replace("/login?loggedOut=1");
      router.refresh();
    } catch {
      setSignOutError("We couldn’t sign you out. Check your connection and try again.");
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <DashboardAccountContext.Provider value={account}>
    <div className="dashboard-layout">
      {sidebarOpen && (
        <button
          type="button"
          className="dashboard-mobile-backdrop"
          aria-label="Close navigation menu"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <div className={`dashboard-sidebar-wrap ${sidebarOpen ? "is-open" : ""}`}>
        <Sidebar
          onNavigate={() => setSidebarOpen(false)}
          activePage={activePage}
          account={account}
          onSignOut={handleSignOut}
          signingOut={signingOut}
          signOutError={signOutError}
        />
      </div>
      <div className="dashboard-content">
        <header className="dashboard-topbar">
          <button
            type="button"
            className="dashboard-mobile-menu"
            aria-label={sidebarOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={sidebarOpen}
            aria-controls="dashboard-sidebar"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className="dashboard-breadcrumb"><span>Workspace</span><span>/</span><strong>{activePage === "store" ? "My Store" : activePage === "products" ? "Products" : activePage === "orders" ? "Orders" : "Overview"}</strong></div>
          <div className="dashboard-topbar-right">
            <span className="dashboard-live-status is-demo"><i /> Demo data</span>
            <Link className="dashboard-notification-button" href="/dashboard#recent-activity" aria-label="View recent activity" title="Recent activity">
              <Bell size={17} />
            </Link>
            <span className="dashboard-topbar-divider" />
            <span className="dashboard-topbar-avatar" role="img" aria-label={`Creator profile: ${account.fullName}`}>{initials(account.fullName)}</span>
          </div>
        </header>
        {children}
      </div>
      <nav className="dashboard-bottom-nav" aria-label="Mobile dashboard navigation">
        <Link
          className={`dashboard-bottom-nav-link${activePage === "overview" ? " is-active" : ""}`}
          href="/dashboard#overview"
          aria-current={activePage === "overview" ? "page" : undefined}
        >
          <LayoutDashboard size={19} />
          <span>Home</span>
        </Link>
        <Link className={`dashboard-bottom-nav-link${activePage === "orders" ? " is-active" : ""}`} href="/dashboard/orders">
          <ShoppingCart size={19} />
          <span>Orders</span>
        </Link>
        <Link className={`dashboard-bottom-nav-link${activePage === "products" ? " is-active" : ""}`} href="/dashboard/products">
          <Package size={19} />
          <span>Products</span>
        </Link>
        <button
          className={`dashboard-bottom-nav-link${activePage === "store" ? " is-active" : ""}`}
          type="button"
          aria-controls="dashboard-sidebar"
          aria-expanded={sidebarOpen}
          onClick={() => setSidebarOpen(!sidebarOpen)}
        >
          {sidebarOpen ? <X size={19} /> : <Menu size={19} />}
          <span>More</span>
        </button>
      </nav>
    </div>
    </DashboardAccountContext.Provider>
  );
}
