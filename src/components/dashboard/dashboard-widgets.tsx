import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  ChevronDown,
  Clock3,
  Eye,
  Package,
  ShoppingBag,
  ShoppingCart,
  Tag,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import {
  bestSellingProducts,
  recentActivities,
  recentOrders,
  salesChartData,
  type DashboardActivity,
  type DashboardProduct,
  type DashboardStat,
  type DashboardOrder,
} from "@/data/dashboard";

export function StatCard({
  stat,
  icon: Icon,
}: {
  stat: DashboardStat;
  icon: LucideIcon;
}) {
  return (
    <Card className="dashboard-stat-card">
      <div className="dashboard-stat-top">
        <span>{stat.label}</span>
        <span className="dashboard-stat-icon"><Icon size={17} strokeWidth={1.8} /></span>
      </div>
      <div className="dashboard-stat-value">{stat.value}</div>
      <div className="dashboard-stat-meta">
        <span className={`dashboard-stat-change ${stat.positive ? "positive" : "negative"}`}>
          {stat.positive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
          {stat.change}
        </span>
        <span>{stat.comparison}</span>
      </div>
    </Card>
  );
}

function buildLinePath(values: number[], width: number, height: number) {
  const min = 0;
  const max = 100;
  return values
    .map((value, index) => {
      const x = (index / (values.length - 1)) * width;
      const y = height - ((value - min) / (max - min)) * height;
      return `${index === 0 ? "M" : "L"} ${x} ${y}`;
    })
    .join(" ");
}

export function SalesChart() {
  const width = 720;
  const height = 220;
  const linePath = buildLinePath(salesChartData.map((item) => item.value), width, height);
  const areaPath = `${linePath} L ${width} ${height} L 0 ${height} Z`;

  return (
    <div className="dashboard-panel chart-panel">
      <div className="dashboard-panel-heading">
        <div>
          <h2>Sales overview</h2>
          <p>Track how your store is performing over time.</p>
        </div>
        <span className="dashboard-select-button" aria-label="Showing last 30 days">
          <CalendarDays size={15} /> Last 30 days <ChevronDown size={14} />
        </span>
      </div>
      <div className="chart-total-row">
        <div>
          <span className="chart-total">$18,492.00</span>
          <span className="chart-total-label">Total revenue</span>
        </div>
        <span className="chart-growth"><ArrowUpRight size={15} /> 8.2%</span>
      </div>
      <div className="dashboard-chart" role="img" aria-label="Sales chart showing an upward trend over the last 30 days">
        <div className="chart-y-labels"><span>$2k</span><span>$1.5k</span><span>$1k</span><span>$500</span><span>$0</span></div>
        <div className="chart-plot">
          <div className="chart-grid-lines"><i /><i /><i /><i /><i /></div>
          <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="sales-fill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="var(--success)" stopOpacity=".18" />
                <stop offset="100%" stopColor="var(--success)" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={areaPath} fill="url(#sales-fill)" />
            <path d={linePath} fill="none" stroke="var(--success)" strokeWidth="3" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />
            {salesChartData.map((item, index) => {
              const x = (index / (salesChartData.length - 1)) * width;
              const y = height - (item.value / 100) * height;
              return <circle key={item.day} cx={x} cy={y} r="4" fill="white" stroke="var(--success)" strokeWidth="2" vectorEffect="non-scaling-stroke" />;
            })}
          </svg>
          <div className="chart-x-labels">
            {salesChartData.map((item) => <span key={item.day}>{item.day}</span>)}
          </div>
        </div>
      </div>
      <div className="chart-legend"><i /> Revenue <span>·</span> <small>Data shown is sample data</small></div>
    </div>
  );
}

function OrderRow({ order }: { order: DashboardOrder }) {
  return (
    <tr>
      <td>
        <div className="order-customer">
          <span className="order-avatar" style={{ backgroundColor: order.color }}>{order.initials}</span>
          <span><strong>{order.customer}</strong><small>{order.email}</small></span>
        </div>
      </td>
      <td><span className="order-id">{order.id}</span></td>
      <td><span className="order-product">{order.product}</span></td>
      <td><span className="order-date">{order.date}</span></td>
      <td><span className={`order-status ${order.status === "Completed" ? "complete" : "processing"}`}><i />{order.status}</span></td>
      <td className="order-amount">{order.amount}</td>
    </tr>
  );
}

export function RecentOrders() {
  return (
    <>
      <div className="dashboard-panel-heading">
        <div><h2>Recent orders</h2><p>A quick look at your latest sales.</p></div>
        <a className="dashboard-text-link" href="#recent-orders">View all <ArrowRight size={14} /></a>
      </div>
      <div className="dashboard-table-wrap">
        <table className="dashboard-orders-table">
          <thead><tr><th>Customer</th><th>Order</th><th>Product</th><th>Date</th><th>Status</th><th>Amount</th></tr></thead>
          <tbody>
            {recentOrders.length > 0
              ? recentOrders.map((order) => <OrderRow key={order.id} order={order} />)
              : (
                <tr>
                  <td className="dashboard-empty-cell" colSpan={6}>
                    <span className="dashboard-empty-icon"><ShoppingBag size={18} /></span>
                    <strong>No orders yet</strong>
                    <small>New orders will appear here.</small>
                  </td>
                </tr>
              )}
          </tbody>
        </table>
      </div>
      <p className="dashboard-scroll-hint">Swipe to see all order details</p>
      <p id="customer-summary" className="dashboard-table-note"><Users size={14} /> 1,028 customers have purchased from your store</p>
    </>
  );
}

function ProductRow({ product, index }: { product: DashboardProduct; index: number }) {
  return (
    <div className="best-product-row">
      <span className="best-product-rank">{String(index + 1).padStart(2, "0")}</span>
      <span className="best-product-cover" style={{ backgroundColor: product.color }}>{product.initials}</span>
      <span className="best-product-info"><strong>{product.name}</strong><small>{product.category} · {product.sales} sales</small></span>
      <span className="best-product-revenue">{product.revenue}</span>
    </div>
  );
}

export function BestSellingProducts() {
  return (
    <>
      <div className="dashboard-panel-heading">
        <div><h2>Best-selling products</h2><p>Your top performers this month.</p></div>
      </div>
      <div className="best-products-list">
        {bestSellingProducts.length > 0
          ? bestSellingProducts.map((product, index) => <ProductRow key={product.name} product={product} index={index} />)
          : (
            <div className="dashboard-empty-state">
              <span className="dashboard-empty-icon"><Package size={18} /></span>
              <strong>No products yet</strong>
              <p>Your best sellers will appear here when you add products.</p>
            </div>
          )}
      </div>
      {bestSellingProducts.length > 0 && (
        <div className="best-products-summary">
          <span><ShoppingBag size={15} /> 758 products sold</span>
          <span className="chart-growth"><ArrowUpRight size={14} /> 14.6%</span>
        </div>
      )}
    </>
  );
}

const activityIcons = {
  order: ShoppingCart,
  product: Package,
  customer: UserRound,
};

function ActivityRow({ activity }: { activity: DashboardActivity }) {
  const Icon = activityIcons[activity.type];

  return (
    <div className="dashboard-activity-row">
      <span className={`dashboard-activity-icon is-${activity.type}`}><Icon size={15} /></span>
      <span className="dashboard-activity-copy">
        <strong>{activity.title}</strong>
        <small>{activity.detail}</small>
      </span>
      <time>{activity.time}</time>
    </div>
  );
}

export function RecentActivities() {
  return (
    <>
      <div className="dashboard-panel-heading">
        <div><h2>Recent activity</h2><p>A quick pulse on your storefront.</p></div>
      </div>
      <div className="dashboard-activity-list">
        {recentActivities.length > 0
          ? recentActivities.map((activity) => <ActivityRow activity={activity} key={activity.id} />)
          : (
            <div className="dashboard-empty-state">
              <span className="dashboard-empty-icon"><Clock3 size={18} /></span>
              <strong>You’re all caught up</strong>
              <p>New activity will show up here.</p>
            </div>
          )}
      </div>
    </>
  );
}

const actions = [
  { title: "Manage products", description: "Create and update your catalog", icon: Package, href: "/dashboard/products" },
  { title: "Review orders", description: "See recent purchases", icon: ShoppingBag, href: "#recent-orders" },
  { title: "View analytics", description: "Check store performance", icon: Eye, href: "#sales-analytics" },
  { title: "View customers", description: "See customer activity", icon: Users, href: "#customer-summary" },
];

export function QuickActions() {
  return (
    <>
      <div className="dashboard-panel-heading">
        <div><h2>Quick links</h2><p>Jump to the places you visit most.</p></div>
      </div>
      <div className="quick-actions-grid">
        {actions.map(({ title, description, icon: Icon, href }) => (
          <a className="quick-action-card" href={href} key={title}>
            <span className="quick-action-icon"><Icon size={18} /></span>
            <span className="quick-action-copy"><strong>{title}</strong><small>{description}</small></span>
            <ArrowUpRight size={16} className="quick-action-arrow" />
          </a>
        ))}
      </div>
      <div className="dashboard-store-preview" id="store-preview">
        <div className="store-preview-icon"><Package size={17} /></div>
        <span><strong>Maya&apos;s Studio</strong><small>digitalstorefront.com/maya · sample storefront link</small></span>
        <span className="dashboard-preview-badge">Preview</span>
      </div>
      <div className="dashboard-store-preview" id="category-summary">
        <div className="store-preview-icon"><Tag size={16} /></div>
        <span><strong>Catalog categories</strong><small>E-books · Templates · Design resources · Courses</small></span>
      </div>
      <div className="sr-only" id="help">Help and support is not connected in this demo.</div>
    </>
  );
}
