export type DashboardStat = {
  id: "products" | "orders" | "revenue" | "views";
  label: string;
  value: string;
  change: string;
  comparison: string;
  positive: boolean;
};

export type DashboardOrder = {
  id: string;
  customer: string;
  initials: string;
  email: string;
  product: string;
  date: string;
  amount: string;
  status: "Completed" | "Processing";
  color: string;
};

export type DashboardProduct = {
  name: string;
  category: string;
  sales: number;
  revenue: string;
  initials: string;
  color: string;
};

export type DashboardActivity = {
  id: string;
  title: string;
  detail: string;
  time: string;
  type: "order" | "product" | "customer";
};

// Static presentation data only. Replace this module with typed Supabase queries
// when store, order, and product tables are connected.
export const dashboardStats: DashboardStat[] = [
  { id: "products", label: "Total products", value: "24", change: "+3", comparison: "vs. last month", positive: true },
  { id: "orders", label: "Total orders", value: "1,284", change: "+12.8%", comparison: "vs. last month", positive: true },
  { id: "revenue", label: "Total revenue", value: "$18,492", change: "+8.2%", comparison: "vs. last month", positive: true },
  { id: "views", label: "Store visitors", value: "8,549", change: "+18.4%", comparison: "vs. last month", positive: true },
];

export const salesChartData = [
  { day: "Nov 22", value: 31 },
  { day: "Nov 25", value: 42 },
  { day: "Nov 28", value: 36 },
  { day: "Dec 1", value: 58 },
  { day: "Dec 4", value: 49 },
  { day: "Dec 7", value: 67 },
  { day: "Dec 10", value: 60 },
  { day: "Dec 13", value: 78 },
  { day: "Dec 17", value: 70 },
  { day: "Dec 21", value: 92 },
];

export const recentOrders: DashboardOrder[] = [
  { id: "DS-1048", customer: "Olivia Rhye", initials: "OR", email: "olivia.r@example.com", product: "Brand Kit Pro", date: "Today, 10:42 AM", amount: "$49.00", status: "Completed", color: "#e8d9cd" },
  { id: "DS-1047", customer: "Phoenix Baker", initials: "PB", email: "phoenix.b@example.com", product: "Creator Planner", date: "Today, 9:18 AM", amount: "$24.00", status: "Completed", color: "#d8e6dc" },
  { id: "DS-1046", customer: "Lana Steiner", initials: "LS", email: "lana.s@example.com", product: "Brand Kit Pro", date: "Yesterday", amount: "$49.00", status: "Processing", color: "#e6dfc9" },
  { id: "DS-1045", customer: "Demi Wilkinson", initials: "DW", email: "demi.w@example.com", product: "Launch Checklist", date: "Dec 19, 2026", amount: "$18.00", status: "Completed", color: "#dce4ee" },
];

export const bestSellingProducts: DashboardProduct[] = [
  { name: "Brand Kit Pro", category: "Design assets", sales: 328, revenue: "$8,044", initials: "BK", color: "#e8d9cd" },
  { name: "Creator Planner", category: "Templates", sales: 246, revenue: "$5,904", initials: "CP", color: "#d8e6dc" },
  { name: "Launch Checklist", category: "E-books", sales: 184, revenue: "$3,312", initials: "LC", color: "#dce4ee" },
];

export const recentActivities: DashboardActivity[] = [
  { id: "activity-1", title: "New order received", detail: "Olivia Rhye purchased Brand Kit Pro", time: "12 min ago", type: "order" },
  { id: "activity-2", title: "Product added", detail: "Creator Planner is now in your catalog", time: "2 hours ago", type: "product" },
  { id: "activity-3", title: "New customer", detail: "Phoenix Baker joined your audience", time: "Yesterday", type: "customer" },
];
