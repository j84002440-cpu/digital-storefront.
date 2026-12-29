import type { Metadata } from "next";
import { DashboardWelcome } from "@/components/dashboard/dashboard-welcome";
import {
  BestSellingProducts,
  QuickActions,
  RecentActivities,
  RecentOrders,
  SalesChart,
  StatCard,
} from "@/components/dashboard/dashboard-widgets";
import { dashboardStats } from "@/data/dashboard";
import Link from "next/link";
import {
  ArrowUpRight,
  Eye,
  Package,
  Percent,
  Plus,
  Settings,
  ShoppingCart,
  UserRound,
  Wallet,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Creator Dashboard | Digital Storefront",
  description: "Manage your products, orders, revenue, and creator storefront.",
};

const statIcons = {
  products: Package,
  orders: ShoppingCart,
  revenue: Wallet,
  views: Eye,
};

const demoSettings = [
  {
    id: "discounts",
    title: "Discounts",
    description: "Discount tools are not connected in this dashboard preview.",
    icon: Percent,
  },
  {
    id: "store-settings",
    title: "Store settings",
    description: "Store preferences will be available when your store is connected.",
    icon: Settings,
  },
  {
    id: "profile-settings",
    title: "Profile settings",
    description: "Profile and account preferences will be available here soon.",
    icon: UserRound,
  },
];

export default function DashboardPage() {
  return (
      <main id="overview" className="dashboard-main">
        <div className="dashboard-heading">
          <div>
            <DashboardWelcome />
            <p className="dashboard-subtitle">Here’s what’s happening with your store today.</p>
          </div>
          <div className="dashboard-heading-actions">
            <a className="dashboard-secondary-button" href="#store-preview">
              Preview store <ArrowUpRight size={16} />
            </a>
            <Link className="dashboard-primary-button dashboard-create-button" href="/dashboard/products">
              <Plus size={16} /> Create product
            </Link>
          </div>
        </div>

        <section className="dashboard-stats" aria-label="Store performance summary">
          {dashboardStats.map((stat) => {
            const Icon = statIcons[stat.id];
            return <StatCard key={stat.id} stat={stat} icon={Icon} />;
          })}
        </section>

        <section id="sales-analytics" className="dashboard-chart-section">
          <SalesChart />
        </section>

        <div className="dashboard-lower-grid">
          <section id="recent-orders" className="dashboard-panel">
            <RecentOrders />
          </section>
          <section id="products" className="dashboard-panel dashboard-product-panel">
            <div id="best-sellers">
              <BestSellingProducts />
            </div>
          </section>
        </div>

        <div className="dashboard-lower-grid dashboard-support-grid">
          <section id="quick-actions" className="dashboard-panel">
            <QuickActions />
          </section>
          <section id="recent-activity" className="dashboard-panel">
            <RecentActivities />
          </section>
        </div>

        <section className="dashboard-settings-grid" aria-label="Demo settings and feature states">
          {demoSettings.map(({ id, title, description, icon: Icon }) => (
            <article id={id} className="dashboard-panel dashboard-settings-card" key={id}>
              <span className="dashboard-settings-icon"><Icon size={17} /></span>
              <div>
                <h2>{title}</h2>
                <p>{description}</p>
              </div>
              <span className="dashboard-preview-badge">Demo only</span>
            </article>
          ))}
        </section>

        <footer id="logout" className="dashboard-footer">
          <span>Digital Storefront dashboard</span>
          <span>Sample analytics data · Product management and live store integrations are not connected</span>
        </footer>
      </main>
  );
}
