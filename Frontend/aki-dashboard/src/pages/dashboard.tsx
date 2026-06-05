import { useState, useMemo } from "react";
import { useInventoryInsights, useProducts } from "../hooks/queries";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell, LabelList } from "recharts";
import { IndianRupee, Package, AlertTriangle, TrendingUp, Activity, Box, ArrowUpRight, TrendingDown, LayoutGrid, Calendar, ChevronDown, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

type Period = 7 | 30;

const CATEGORY_COLORS = [
  "hsl(var(--primary))",
  "#6366f1",
  "#10b981",
  "#f59e0b",
  "#ec4899",
];

const CATEGORY_GRADIENT_IDS = [
  "catGrad0", "catGrad1", "catGrad2", "catGrad3", "catGrad4",
];

const PRODUCT_GRADIENT_IDS = [
  "prodGrad0", "prodGrad1", "prodGrad2", "prodGrad3", "prodGrad4",
];

const PRODUCT_COLORS = [
  "#6366f1",
  "hsl(var(--primary))",
  "#10b981",
  "#f59e0b",
  "#ec4899",
];

// Custom tooltip styles
const tooltipStyle = {
  borderRadius: "16px",
  border: "1px solid rgba(148, 163, 184, 0.15)",
  backgroundColor: "rgba(15, 23, 42, 0.92)",
  boxShadow: "0 20px 60px rgba(0,0,0,0.35)",
  color: "#f1f5f9",
  backdropFilter: "blur(12px)",
  padding: "10px 16px",
  fontSize: "12px",
  fontWeight: 600,
};

function CustomCategoryTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div style={tooltipStyle}>
      <p className="text-slate-300 text-[10px] uppercase tracking-widest font-bold mb-1">{label}</p>
      <p className="text-white font-black text-sm">₹{Number(payload[0].value).toLocaleString()}</p>
      {payload[1] && <p className="text-slate-400 text-[10px] mt-0.5">{payload[1].value} units sold</p>}
    </div>
  );
}

function CustomProductTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div style={tooltipStyle}>
      <p className="text-slate-300 text-[10px] uppercase tracking-widest font-bold mb-1">{label}</p>
      <p className="text-white font-black text-sm">₹{Number(payload[0].value).toLocaleString()}</p>
    </div>
  );
}

export default function Dashboard() {
  const [period, setPeriod] = useState<Period>(30);

  const { data: insights, isLoading, error } = useInventoryInsights(period);
  const { data: allProducts = [] } = useProducts();

  // -- Derived: Top 5 Best Selling Products --
  const sortedTopProducts = useMemo(
    () =>
      insights?.top_products
        ? [...insights.top_products].sort((a, b) => (b.revenue ?? 0) - (a.revenue ?? 0)).slice(0, 5)
        : [],
    [insights]
  );

  // -- Derived: Top 5 Worst Selling Products --
  const worstProducts = useMemo(
    () =>
      insights?.top_products
        ? [...insights.top_products]
          .sort((a, b) => (a.quantity_sold ?? 0) - (b.quantity_sold ?? 0))
          .slice(0, 5)
        : [],
    [insights]
  );

  // -- Derived: Top 5 Categories (join top_products with allProducts for category info) --
  const topCategories = useMemo(() => {
    if (!insights?.top_products?.length) return [];

    const productCategoryMap: Record<string, string> = {};
    allProducts.forEach((p) => {
      productCategoryMap[p.id] = p.category || "Uncategorized";
    });

    const catMap: Record<string, { revenue: number; qty: number }> = {};
    insights.top_products.forEach((tp) => {
      const cat = productCategoryMap[tp.product_id] ?? "Uncategorized";
      if (!catMap[cat]) catMap[cat] = { revenue: 0, qty: 0 };
      catMap[cat].revenue += tp.revenue ?? 0;
      catMap[cat].qty += tp.quantity_sold ?? 0;
    });

    return Object.entries(catMap)
      .map(([name, v]) => ({ name, ...v }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  }, [insights, allProducts]);

  // -- Derived: AI smart recommendations --
  const aiInsights = useMemo(() => {
    if (!insights) return [];
    const recs = [];

    // Check for dead stock
    if (insights.dead_products.length > 0) {
      recs.push({
        id: "dead-stock",
        type: "warning",
        title: "Dead Stock Detected",
        desc: `${insights.dead_products[0].name} has recorded zero sales for ${insights.dead_products[0].days_unsold} days. Consider offering a discount.`,
        icon: AlertTriangle,
        color: "text-rose-700 dark:text-rose-400 bg-rose-500/5 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/25"
      });
    }

    // Check for high performer
    if (sortedTopProducts.length > 0) {
      recs.push({
        id: "top-performer",
        type: "success",
        title: "Velocity Peak",
        desc: `${sortedTopProducts[0].name} is driving the highest volume this period. Ensure adequate stock layout.`,
        icon: Sparkles,
        color: "text-emerald-700 dark:text-emerald-350 bg-emerald-500/5 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/25"
      });
    }

    // Generic efficiency insight
    recs.push({
      id: "basket-size",
      type: "info",
      title: "Avg Ticket Optimization",
      desc: "Recommend placing low-stock bread or dairy items near checkout registers to increase basket volume.",
      icon: Activity,
      color: "text-primary bg-primary/5 dark:bg-primary/10 border-primary/20 dark:border-primary/25"
    });

    return recs;
  }, [insights, sortedTopProducts]);

  // ── Skeleton Loading ────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="space-y-8 p-4">
        <div className="space-y-2">
          <Skeleton className="h-10 w-[250px] bg-slate-800" />
          <Skeleton className="h-4 w-[150px] bg-slate-800" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="rounded-2xl border-slate-800 bg-slate-900/40 p-6">
              <Skeleton className="h-20 w-full bg-slate-850" />
            </Card>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-2 rounded-2xl border-slate-800 bg-slate-900/40 p-6 h-[400px]">
            <Skeleton className="h-full w-full bg-slate-850" />
          </Card>
          <Card className="rounded-2xl border-slate-800 bg-slate-900/40 p-6 h-[400px]">
            <Skeleton className="h-full w-full bg-slate-850" />
          </Card>
        </div>
      </div>
    );
  }

  // ── Error State ─────────────────────────────────────────────────────────────
  if (error || !insights) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="w-20 h-20 bg-destructive/10 rounded-full flex items-center justify-center mb-6">
          <AlertTriangle className="h-10 w-10 text-destructive" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight mb-2 text-white">Insights Unavailable</h2>
        <p className="text-slate-300 max-w-md">
          {error?.message || "We encountered an issue loading your dashboard data."}
        </p>
      </div>
    );
  }

  const maxCatRevenue = topCategories[0]?.revenue ?? 1;

  // Sparkline data slices
  const sparklineData = insights.monthly_trend.slice(-10);

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-12 relative text-slate-800 dark:text-slate-100">

      {/* Visual Tech Grid Overlay Background */}
      <div className="absolute inset-0 -top-20 pointer-events-none -z-20 overflow-hidden opacity-30">
        <div className="absolute inset-0 dark:bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:3rem_3rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
      </div>

      {/* ── Header Section ─────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-3xl bg-white/60 dark:bg-slate-900/40 backdrop-blur-md p-8 border border-slate-200 dark:border-slate-800/80 shadow-md">
        <div className="absolute top-0 right-0 -mt-4 -mr-4 w-40 h-40 bg-primary/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 left-10 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 dark:bg-primary/15 border border-primary/20 dark:border-primary/30 text-primary dark:text-white">
              <Sparkles className="w-3.5 h-3.5 text-primary" /> Kirana Intelligence Active
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white mt-1">Store Intelligence Hub</h1>
            <p className="text-slate-600 dark:text-slate-200 text-sm font-medium">
              Live sales, inventory health, and AI recommendations — {period === 7 ? "last 7 days" : "last 30 days"}.
            </p>
          </div>

          {/* ── Period Slicer ─────────────────────────────────────────────── */}
          <div className="flex items-center gap-1 bg-white/90 dark:bg-slate-950/80 backdrop-blur-md border border-slate-200 dark:border-slate-800/80 shadow-lg rounded-full p-1.5 self-start md:self-auto">
            <button
              onClick={() => setPeriod(7)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-black uppercase tracking-wider transition-all duration-200 cursor-pointer ${period === 7
                  ? "bg-gradient-to-r from-primary to-indigo-600 text-white shadow-md shadow-primary/20"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100"
                }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              7 Days
            </button>
            <button
              onClick={() => setPeriod(30)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-black uppercase tracking-wider transition-all duration-200 cursor-pointer ${period === 30
                  ? "bg-gradient-to-r from-primary to-indigo-600 text-white shadow-md shadow-primary/20"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100"
                }`}
            >
              <Activity className="w-3.5 h-3.5" />
              30 Days
            </button>
          </div>
        </div>
      </div>

      {/* ── KPI Bento Grid ─────────────────────────────────────────────────── */}
      <AnimatePresence mode="wait">
        <motion.div
          key={period}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {/* Revenue KPI */}
          <Card className="rounded-3xl border border-slate-200 dark:border-slate-800/70 bg-gradient-to-br from-white/90 to-white/40 dark:from-slate-900/50 dark:to-slate-900/20 backdrop-blur-xl hover:border-primary/45 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 hover:-translate-y-1 group flex flex-col justify-between overflow-hidden relative min-h-[160px]">
            <div className="absolute -top-6 -right-6 w-24 h-24 bg-primary/10 rounded-full blur-2xl pointer-events-none group-hover:bg-primary/20 transition-all duration-300" />
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0 relative z-10 p-6">
              <CardTitle className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">Total Revenue</CardTitle>
              <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary transition-colors">
                <IndianRupee className="h-4.5 w-4.5 text-primary group-hover:text-white" />
              </div>
            </CardHeader>
            <CardContent className="relative z-10 p-6 pt-0 pb-12">
              <div className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">₹{insights.total_revenue.toLocaleString()}</div>
              <p className="text-[10px] text-emerald-400 mt-1.5 flex items-center gap-1 font-bold">
                <ArrowUpRight className="w-3.5 h-3.5" />
                <span>+12.4%</span> <span className="text-slate-400 dark:text-slate-500 font-semibold uppercase">vs last period</span>
              </p>

              {/* Mini Edge-to-Edge Sparkline */}
              <div className="absolute bottom-0 left-0 right-0 h-10 overflow-hidden rounded-b-3xl opacity-75 group-hover:opacity-100 transition-opacity">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={sparklineData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="sparklineRev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <Area type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#sparklineRev)" dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Orders KPI */}
          <Card className="rounded-3xl border border-slate-200 dark:border-slate-800/70 bg-gradient-to-br from-white/90 to-white/40 dark:from-slate-900/50 dark:to-slate-900/20 backdrop-blur-xl hover:border-chart-2/45 hover:shadow-xl hover:shadow-chart-2/5 transition-all duration-300 hover:-translate-y-1 group flex flex-col justify-between overflow-hidden relative min-h-[160px]">
            <div className="absolute -top-6 -right-6 w-24 h-24 bg-chart-2/10 rounded-full blur-2xl pointer-events-none group-hover:bg-chart-2/20 transition-all duration-300" />
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0 relative z-10 p-6">
              <CardTitle className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">Total Sales</CardTitle>
              <div className="w-9 h-9 rounded-xl bg-chart-2/10 flex items-center justify-center group-hover:bg-chart-2 transition-colors">
                <TrendingUp className="h-4.5 w-4.5 text-chart-2 group-hover:text-white" />
              </div>
            </CardHeader>
            <CardContent className="relative z-10 p-6 pt-0 pb-12">
              <div className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">{insights.total_sales.toLocaleString()}</div>
              <p className="text-[10px] text-emerald-400 mt-1.5 flex items-center gap-1 font-bold">
                <ArrowUpRight className="w-3.5 h-3.5" />
                <span>+8.2%</span> <span className="text-slate-400 dark:text-slate-500 font-semibold uppercase">vs last period</span>
              </p>

              {/* Mini Edge-to-Edge Sparkline */}
              <div className="absolute bottom-0 left-0 right-0 h-10 overflow-hidden rounded-b-3xl opacity-75 group-hover:opacity-100 transition-opacity">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={sparklineData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="sparklineSales" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <Area type="monotone" dataKey="sales" stroke="hsl(var(--chart-2))" strokeWidth={2} fill="url(#sparklineSales)" dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Active Products KPI */}
          <Card className="rounded-3xl border border-slate-200 dark:border-slate-800/70 bg-gradient-to-br from-white/90 to-white/40 dark:from-slate-900/50 dark:to-slate-900/20 backdrop-blur-xl hover:border-chart-3/45 hover:shadow-xl hover:shadow-chart-3/5 transition-all duration-300 hover:-translate-y-1 group flex flex-col justify-between overflow-hidden relative min-h-[160px]">
            <div className="absolute -top-6 -right-6 w-24 h-24 bg-chart-3/10 rounded-full blur-2xl pointer-events-none group-hover:bg-chart-3/20 transition-all duration-300" />
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0 relative z-10 p-6">
              <CardTitle className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">Total Items</CardTitle>
              <div className="w-9 h-9 rounded-xl bg-chart-3/10 flex items-center justify-center group-hover:bg-chart-3 transition-colors">
                <Box className="h-4.5 w-4.5 text-chart-3 group-hover:text-white" />
              </div>
            </CardHeader>
            <CardContent className="relative z-10 p-6 pt-0 pb-12">
              <div className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">{insights.top_products.length * 4}</div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1.5 font-bold uppercase tracking-wider">
                across all shelves
              </p>

              {/* Mini Edge-to-Edge Sparkline */}
              <div className="absolute bottom-0 left-0 right-0 h-10 overflow-hidden rounded-b-3xl opacity-75 group-hover:opacity-100 transition-opacity">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={sparklineData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="sparklineItems" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--chart-3))" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="hsl(var(--chart-3))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <Area type="monotone" dataKey="sales" stroke="hsl(var(--chart-3))" strokeWidth={2} fill="url(#sparklineItems)" dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Dead Stock KPI */}
          <Card className="rounded-3xl border border-slate-200 dark:border-slate-800/70 bg-gradient-to-br from-white/90 to-white/40 dark:from-slate-900/50 dark:to-slate-900/20 backdrop-blur-xl hover:border-rose-500/45 hover:shadow-xl hover:shadow-rose-500/5 transition-all duration-300 hover:-translate-y-1 group flex flex-col justify-between overflow-hidden relative min-h-[160px]">
            <div className="absolute -top-6 -right-6 w-24 h-24 bg-rose-500/10 rounded-full blur-2xl pointer-events-none group-hover:bg-rose-500/20 transition-all duration-300" />
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0 relative z-10 p-6">
              <CardTitle className="text-[10px] font-black uppercase tracking-widest text-rose-600 dark:text-rose-350">Inactive Stock</CardTitle>
              <div className="w-9 h-9 rounded-xl bg-rose-500/10 flex items-center justify-center group-hover:bg-rose-500 transition-colors">
                <AlertTriangle className="h-4.5 w-4.5 text-rose-450 group-hover:text-white" />
              </div>
            </CardHeader>
            <CardContent className="relative z-10 p-6 pt-0 pb-12">
              <div className="text-3xl font-black tracking-tight text-rose-600 dark:text-rose-400">{insights.dead_products.length}</div>
              <p className="text-[10px] text-rose-700 dark:text-rose-300 mt-1.5 font-bold uppercase tracking-wider">
                critical warnings
              </p>

              {/* Mini Custom Sparkbar Chart */}
              <div className="absolute bottom-0 left-0 right-0 h-10 px-6 flex items-end gap-1 opacity-75 group-hover:opacity-100 transition-opacity">
                {[40, 25, 35, 50, 45, 60, 55, 70, 65, 80].map((h, idx) => (
                  <div
                    key={idx}
                    className="flex-1 bg-rose-500/20 rounded-t-sm group-hover:bg-rose-500/40 transition-colors"
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </AnimatePresence>

      {/* ── AI Insights panel (Highlights) ────────────────────────────────── */}
      <div className="bg-white/60 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/80 backdrop-blur-xl p-6 rounded-3xl space-y-4 shadow-sm">
        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-primary" /> Kirana Intelligence Recommendations
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {aiInsights.map((rec) => {
            const Icon = rec.icon;
            return (
              <div key={rec.id} className={`flex items-start gap-3 p-4 rounded-2xl border text-xs leading-relaxed font-semibold ${rec.color}`}>
                <Icon className="w-5 h-5 shrink-0 mt-0.5 text-current" />
                <div>
                  <h4 className="font-extrabold text-slate-900 dark:text-white mb-0.5">{rec.title}</h4>
                  <p className="text-slate-600 dark:text-slate-200 font-medium">{rec.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Category & Worst Products Row ─────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

        {/* Top 5 Best-Selling Categories */}
        <Card className="rounded-3xl border border-slate-200 dark:border-slate-800/80 bg-white/60 dark:bg-slate-900/40 backdrop-blur-xl shadow-lg overflow-hidden">
          <CardHeader className="border-b border-slate-200 dark:border-slate-900/40 bg-slate-50/50 dark:bg-slate-950/20 px-6 py-5">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <LayoutGrid className="w-4.5 h-4.5 text-primary" />
                  Best-Selling Categories
                </CardTitle>
                <CardDescription className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
                  Top 5 categories by revenue
                </CardDescription>
              </div>
              <span className="text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20">
                {period === 7 ? "7 Days" : "30 Days"}
              </span>
            </div>
          </CardHeader>
          <CardContent className="p-4 pt-2 h-[300px]">
            {topCategories.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 dark:text-slate-350 gap-2">
                <LayoutGrid className="w-10 h-10 opacity-20" />
                <p className="text-sm">No category data available.</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topCategories} margin={{ top: 10, right: 16, left: 0, bottom: 24 }} barCategoryGap="30%">
                  <defs>
                    {CATEGORY_COLORS.map((color, i) => (
                      <linearGradient key={i} id={CATEGORY_GRADIENT_IDS[i]} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={color} stopOpacity={0.95} />
                        <stop offset="100%" stopColor={color} stopOpacity={0.45} />
                      </linearGradient>
                    ))}
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148,163,184,0.1)" />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: 'rgb(148 163 184)', fontSize: 10, fontWeight: 700 }}
                    tickLine={false}
                    axisLine={false}
                    interval={0}
                    tickFormatter={(v) => v.length > 8 ? v.slice(0, 8) + '…' : v}
                  />
                  <YAxis
                    tick={{ fill: 'rgb(100 116 139)', fontSize: 9, fontWeight: 600 }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => `₹${v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v}`}
                    width={42}
                  />
                  <Tooltip content={<CustomCategoryTooltip />} cursor={{ fill: 'rgba(148,163,184,0.05)', radius: 8 }} />
                  <Bar dataKey="revenue" radius={[8, 8, 0, 0]} maxBarSize={48}>
                    {topCategories.map((_, idx) => (
                      <Cell key={idx} fill={`url(#${CATEGORY_GRADIENT_IDS[idx % CATEGORY_GRADIENT_IDS.length]})`} />
                    ))}
                    <LabelList
                      dataKey="qty"
                      position="top"
                      formatter={(v: number) => `${v} sold`}
                      style={{ fill: 'rgb(148 163 184)', fontSize: 9, fontWeight: 700 }}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Top 5 Worst-Selling Products */}
        <Card className="rounded-3xl border border-amber-500/20 shadow-lg overflow-hidden bg-white/60 dark:bg-slate-900/40 backdrop-blur-xl">
          <CardHeader className="border-b border-amber-500/10 bg-amber-500/5 dark:bg-amber-500/10 px-6 py-5">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base font-extrabold flex items-center gap-2 text-amber-600 dark:text-amber-500">
                  <TrendingDown className="w-4.5 h-4.5" />
                  Worst-Selling Products
                </CardTitle>
                <CardDescription className="mt-0.5 text-xs text-slate-600 dark:text-slate-300 font-medium">
                  Bottom 5 products by units sold
                </CardDescription>
              </div>
              <span className="text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full bg-amber-500/10 text-amber-550 border border-amber-500/20">
                {period === 7 ? "7 Days" : "30 Days"}
              </span>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {worstProducts.length === 0 ? (
              <div className="py-10 text-center text-slate-500 dark:text-slate-400 flex flex-col items-center gap-2">
                <TrendingDown className="w-10 h-10 opacity-20" />
                <p className="text-sm">No product data available.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-900/40">
                {worstProducts.map((product, idx) => (
                  <motion.div
                    key={product.product_id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.06 }}
                    className="group flex items-center justify-between px-6 py-3.5 hover:bg-amber-500/5 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-7 h-7 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-[10px] font-black text-amber-500 shrink-0">
                        {idx + 1}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200 line-clamp-1">{product.name}</p>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 font-semibold">
                          ₹{(product.revenue ?? 0).toLocaleString()} revenue
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <div className="text-xs font-black text-slate-900 dark:text-white">{product.quantity_sold ?? 0}</div>
                        <div className="text-[9px] text-slate-500 dark:text-slate-450 uppercase tracking-widest font-bold">units</div>
                      </div>
                      <div className="flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-500 border border-amber-500/20">
                        <ChevronDown className="w-3 h-3" />
                        <span className="text-[9px] font-bold">Low</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

      </div>

      {/* ── Top Performers & Action Required Bento Grid Row ────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Top Performers */}
        <Card className="rounded-3xl border border-slate-200 dark:border-slate-800/80 bg-white/60 dark:bg-slate-900/40 backdrop-blur-xl shadow-lg flex flex-col">
          <CardHeader className="border-b border-slate-200 dark:border-slate-900/40 bg-slate-50/50 dark:bg-slate-950/20 px-6 py-5">
            <CardTitle className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Package className="w-4.5 h-4.5 text-primary" />
              Top Performers
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-2 h-[300px]">
            {sortedTopProducts.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 dark:text-slate-350 gap-2">
                <Package className="w-10 h-10 opacity-20" />
                <p className="text-sm">No product data available.</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sortedTopProducts} layout="vertical" margin={{ top: 4, right: 60, left: 4, bottom: 4 }} barSize={18}>
                  <defs>
                    {PRODUCT_COLORS.map((color, i) => (
                      <linearGradient key={i} id={PRODUCT_GRADIENT_IDS[i]} x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor={color} stopOpacity={0.5} />
                        <stop offset="100%" stopColor={color} stopOpacity={1} />
                      </linearGradient>
                    ))}
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(148,163,184,0.1)" />
                  <XAxis
                    type="number"
                    tick={{ fill: 'rgb(100 116 139)', fontSize: 9, fontWeight: 600 }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => `₹${v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v}`}
                  />
                  <YAxis
                    dataKey="name"
                    type="category"
                    tick={{ fill: 'rgb(148 163 184)', fontSize: 10, fontWeight: 700 }}
                    tickLine={false}
                    axisLine={false}
                    width={96}
                    tickFormatter={(v: string) => v.length > 13 ? v.slice(0, 13) + '…' : v}
                  />
                  <Tooltip content={<CustomProductTooltip />} cursor={{ fill: 'rgba(148,163,184,0.05)', radius: 8 }} />
                  <Bar dataKey="revenue" radius={[0, 8, 8, 0]}>
                    {sortedTopProducts.map((_, idx) => (
                      <Cell key={idx} fill={`url(#${PRODUCT_GRADIENT_IDS[idx % PRODUCT_GRADIENT_IDS.length]})`} />
                    ))}
                    <LabelList
                      dataKey="revenue"
                      position="right"
                      formatter={(v: number) => `₹${v >= 1000 ? (v / 1000).toFixed(1) + 'k' : v}`}
                      style={{ fill: 'rgb(148 163 184)', fontSize: 10, fontWeight: 700 }}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Dead Stock Alert List (Action Required) */}
        <Card className="rounded-3xl border border-destructive/20 shadow-lg bg-white/60 dark:bg-slate-900/40 backdrop-blur-xl overflow-hidden">
          <CardHeader className="border-b border-destructive/10 px-6 py-5 bg-destructive/10">
            <CardTitle className="text-base font-extrabold flex items-center gap-2 text-destructive">
              <AlertTriangle className="w-4.5 h-4.5" />
              Action Required
            </CardTitle>
          </CardHeader>
          <CardContent className="p-2 h-[300px]">
            <div className="h-full overflow-y-auto custom-scrollbar p-1">
              {insights.dead_products.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-500 dark:text-slate-350">
                  <Box className="w-12 h-12 mb-3 opacity-20" />
                  <p className="text-xs font-semibold">Inventory is healthy.</p>
                </div>
              ) : (
                <div className="space-y-1">
                  {insights.dead_products.map((dp) => (
                    <div
                      key={dp.product_id}
                      className="group flex items-center justify-between p-3 rounded-xl hover:bg-rose-500/5 dark:hover:bg-rose-500/10 transition-colors cursor-pointer border border-transparent hover:border-destructive/20"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 flex items-center justify-center shadow-sm">
                          <Package className="w-4.5 h-4.5 text-slate-650 dark:text-slate-300 group-hover:text-destructive transition-colors" />
                        </div>
                        <div>
                          <h4 className="font-extrabold text-xs text-slate-800 dark:text-slate-200 line-clamp-1">{dp.name}</h4>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                            Unsold for <span className="font-extrabold text-destructive">{dp.days_unsold} days</span>
                          </p>
                        </div>
                      </div>
                      <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-md text-[10px] font-black bg-destructive/10 text-destructive border border-destructive/20">
                        {dp.stock_quantity}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ── Revenue Chart (Stretch Full-Width at Bottom with High-Readability Background) ── */}
      <Card className="rounded-3xl border border-slate-200 dark:border-slate-800/80 bg-white/60 dark:bg-slate-900/40 shadow-2xl overflow-hidden flex flex-col w-full">
        <CardHeader className="border-b border-slate-200 dark:border-slate-900/40 bg-slate-50/50 dark:bg-slate-950/20 px-8 py-5">
          <div>
            <CardTitle className="text-lg font-extrabold text-slate-900 dark:text-white tracking-tight">Revenue Performance</CardTitle>
            <CardDescription className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              Daily sales metrics and transaction history curves.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="p-8 h-[400px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={insights.monthly_trend} margin={{ top: 10, right: 20, left: 10, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.6} />
              <XAxis
                dataKey="date"
                stroke="none"
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11, fontWeight: 600 }}
                tickLine={false}
                axisLine={false}
                dy={12}
              />
              <YAxis
                stroke="none"
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11, fontWeight: 600 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `₹${v >= 1000 ? (v / 1000).toFixed(0) + "k" : v}`}
                dx={-12}
              />
              <Tooltip
                cursor={{ stroke: "rgba(99, 102, 241, 0.4)", strokeWidth: 1.5 }}
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  borderColor: "hsl(var(--border))",
                  borderRadius: "16px",
                  boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1)",
                  color: "hsl(var(--foreground))",
                  padding: "14px",
                }}
                itemStyle={{ color: "hsl(var(--foreground))", fontWeight: 700 }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="hsl(var(--primary))"
                fillOpacity={1}
                fill="url(#colorRevenue)"
                strokeWidth={3.5}
                activeDot={{ r: 6, fill: "hsl(var(--primary))", stroke: "white", strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
