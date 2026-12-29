import {
  ArrowDownRight,
  ArrowUpRight,
  BookOpen,
  Heart,
  LayoutDashboard,
  MoreHorizontal,
  Package,
  Search,
  ShoppingBag,
  Sparkles,
  TrendingUp,
} from "lucide-react";

const products = [
  { name: "The Sunday Reset", kind: "Digital planner", price: "$18", art: "product-art-planner" },
  { name: "Soft Focus Presets", kind: "Lightroom presets", price: "$24", art: "product-art-presets" },
  { name: "The Creative Edit", kind: "Creator guide", price: "$14", art: "product-art-guide" },
];

export function StorefrontPreview() {
  return (
    <div className="store-preview-frame" aria-label="Example creator storefront preview">
      <div className="store-preview-browser">
        <span className="store-browser-dots"><i /><i /><i /></span>
        <span className="store-browser-address">✦ mayachen.studio</span>
        <MoreHorizontal size={17} />
      </div>
      <div className="store-preview-content">
        <div className="store-preview-toolbar">
          <span className="store-preview-brand"><span>m.</span> maya chen</span>
          <div><Search size={15} /><ShoppingBag size={15} /></div>
        </div>
        <div className="store-preview-cover">
          <span className="store-preview-cover-stamp"><Sparkles size={14} /> MADE BY MAYA</span>
          <div className="store-preview-avatar">m</div>
          <h2>A softer kind<br />of everyday.</h2>
          <p>Thoughtful tools for creative living.</p>
        </div>
        <div className="store-preview-products-heading">
          <div><span>MADE FOR YOUR MOMENTS</span><h3>A few favorites</h3></div>
          <span>View all <ArrowUpRight size={13} /></span>
        </div>
        <div className="store-preview-products">
          {products.map((product) => (
            <article className={`store-preview-product ${product.art}`} key={product.name}>
              <div className="store-product-artwork">
                {product.art === "product-art-planner" && <BookOpen size={23} />}
                {product.art === "product-art-presets" && <Sparkles size={23} />}
                {product.art === "product-art-guide" && <Heart size={22} />}
                <span>{product.art === "product-art-planner" ? "SUNDAY\nRESET" : product.art === "product-art-presets" ? "SOFT\nFOCUS" : "THE\nEDIT"}</span>
              </div>
              <div className="store-product-caption">
                <span><strong>{product.name}</strong><small>{product.kind}</small></span>
                <b>{product.price}</b>
              </div>
            </article>
          ))}
        </div>
        <div className="store-preview-footer">A little shop by Maya Chen <Heart size={12} /></div>
      </div>
    </div>
  );
}

const dashboardStats = [
  { label: "Total sales", value: "$8,240", change: "+12.8%", icon: TrendingUp },
  { label: "Orders", value: "386", change: "+8.2%", icon: ShoppingBag },
  { label: "Store visits", value: "2,418", change: "+16.4%", icon: ArrowUpRight },
];

const chartBars = [36, 48, 41, 62, 54, 73, 63, 81, 72, 94, 78, 100];

export function CreatorDashboardPreview() {
  return (
    <div className="dashboard-preview-frame" aria-label="Illustrative creator dashboard preview">
      <div className="dashboard-preview-sidebar">
        <span className="dashboard-preview-logo"><Sparkles size={15} /></span>
        <span className="dashboard-preview-nav is-active"><LayoutDashboard size={16} /></span>
        <span className="dashboard-preview-nav"><Package size={16} /></span>
        <span className="dashboard-preview-nav"><ShoppingBag size={16} /></span>
        <span className="dashboard-preview-nav"><TrendingUp size={16} /></span>
      </div>
      <div className="dashboard-preview-main">
        <div className="dashboard-preview-topbar">
          <span>Overview <span>/ Your store</span></span>
          <span className="dashboard-preview-avatar">MC</span>
        </div>
        <div className="dashboard-preview-heading">
          <div><span>MONDAY, DECEMBER 21</span><h3>Good morning, Maya <span>✦</span></h3><p>Here’s what’s happening with your store today.</p></div>
          <button type="button"><Package size={13} /> Add product</button>
        </div>
        <div className="dashboard-preview-stats">
          {dashboardStats.map(({ label, value, change, icon: Icon }) => (
            <div className="dashboard-preview-stat" key={label}>
              <span>{label}<Icon size={14} /></span>
              <strong>{value}</strong>
              <small><ArrowUpRight size={12} /> {change} this month</small>
            </div>
          ))}
        </div>
        <div className="dashboard-preview-chart">
          <div className="dashboard-preview-chart-heading">
            <span><strong>Sales overview</strong><small>Your store is finding its rhythm.</small></span>
            <span>Last 30 days</span>
          </div>
          <div className="dashboard-preview-graph" role="img" aria-label="Illustrative sales chart trending upward">
            <div className="dashboard-preview-grid-lines"><i /><i /><i /><i /></div>
            <div className="dashboard-preview-bars">
              {chartBars.map((height, index) => (
                <span key={index} style={{ height: `${height}%` }} />
              ))}
            </div>
          </div>
          <div className="dashboard-preview-chart-foot">
            <span><i /> Revenue</span><span><ArrowDownRight size={12} /> Demo data</span>
          </div>
        </div>
        <div className="dashboard-preview-bottom">
          <span><span className="dashboard-preview-cover">SR</span><span><strong>The Sunday Reset</strong><small>Top product · 84 sales</small></span></span>
          <b>$1,512 <ArrowUpRight size={13} /></b>
        </div>
      </div>
    </div>
  );
}
