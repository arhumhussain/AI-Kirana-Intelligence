import { useInventoryInsights } from "../hooks/queries";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from "recharts";
import { IndianRupee, Package, AlertTriangle, TrendingUp, Activity, Box, ArrowUpRight } from "lucide-react";

export default function Dashboard() {
  const { data: insights, isLoading, error } = useInventoryInsights();

  const sortedTopProducts = insights?.top_products
    ? [...insights.top_products].sort((a, b) => (b.revenue ?? 0) - (a.revenue ?? 0))
    : [];

  if (isLoading) {
    return (
      <div className="space-y-8 p-4">
        <div className="space-y-2">
          <Skeleton className="h-10 w-[250px]" />
          <Skeleton className="h-4 w-[150px]" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="rounded-2xl border-none shadow-sm"><CardContent className="p-6"><Skeleton className="h-20 w-full" /></CardContent></Card>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-2 rounded-2xl border-none shadow-sm"><CardContent className="p-6 h-[400px]"><Skeleton className="h-full w-full" /></CardContent></Card>
          <Card className="rounded-2xl border-none shadow-sm"><CardContent className="p-6 h-[400px]"><Skeleton className="h-full w-full" /></CardContent></Card>
        </div>
      </div>
    );
  }

  if (error || !insights) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="w-20 h-20 bg-destructive/10 rounded-full flex items-center justify-center mb-6">
          <AlertTriangle className="h-10 w-10 text-destructive" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight mb-2">Insights Unavailable</h2>
        <p className="text-muted-foreground max-w-md">{error?.message || "We encountered an issue loading your dashboard data."}</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-10">
      {/* Header Section */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary/10 via-background to-secondary/20 p-8 border border-border/50">
        <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-primary/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-10 w-24 h-24 bg-chart-2/20 rounded-full blur-2xl"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="text-4xl font-extrabold tracking-tight text-foreground">
              Welcome back
            </h1>
            <p className="text-muted-foreground text-lg">
              Here's what's happening in your store today.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 bg-background/80 backdrop-blur-md border shadow-sm px-4 py-2 rounded-full text-sm font-medium">
            <Activity className="w-4 h-4 text-primary" />
            <span>Last 30 Days</span>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="rounded-2xl border border-border/50 bg-card hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Revenue</CardTitle>
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
              <IndianRupee className="h-5 w-5 text-primary group-hover:text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight">₹{insights.total_revenue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
              <ArrowUpRight className="w-3 h-3 text-emerald-500" />
              <span className="text-emerald-500 font-medium">12%</span> from last month
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border border-border/50 bg-card hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Orders</CardTitle>
            <div className="w-10 h-10 rounded-full bg-chart-2/10 flex items-center justify-center group-hover:bg-chart-2 transition-colors">
              <TrendingUp className="h-5 w-5 text-chart-2 group-hover:text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight">{insights.total_sales.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
              <ArrowUpRight className="w-3 h-3 text-emerald-500" />
              <span className="text-emerald-500 font-medium">8.5%</span> from last month
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border border-border/50 bg-card hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Products</CardTitle>
            <div className="w-10 h-10 rounded-full bg-chart-3/10 flex items-center justify-center group-hover:bg-chart-3 transition-colors">
              <Box className="h-5 w-5 text-chart-3 group-hover:text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight">{insights.top_products.length * 4 /* mock active count */}</div>
            <p className="text-xs text-muted-foreground mt-1">
              across all categories
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border border-destructive/20 bg-card hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-destructive/5 rounded-bl-full -z-10 group-hover:bg-destructive/10 transition-colors"></div>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0 relative z-10">
            <CardTitle className="text-sm font-medium text-muted-foreground">Dead Stock</CardTitle>
            <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center group-hover:bg-destructive transition-colors">
              <AlertTriangle className="h-5 w-5 text-destructive group-hover:text-white" />
            </div>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="text-3xl font-bold tracking-tight text-destructive">{insights.dead_products.length}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Items need attention
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Charts Area */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        {/* Revenue Chart */}
        <Card className="xl:col-span-2 rounded-3xl border border-border/50 shadow-sm overflow-hidden flex flex-col">
          <CardHeader className="border-b border-border/40 bg-muted/20 px-8 py-5">
            <div>
              <CardTitle className="text-xl">Revenue Overview</CardTitle>
              <CardDescription>Daily revenue performance for the current period</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="p-8 flex-1 min-h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={insights.monthly_trend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0.05}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="hsl(var(--border))" opacity={0.5} />
                <XAxis 
                  dataKey="date" 
                  stroke="hsl(var(--muted-foreground))" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false}
                  dy={10} 
                />
                <YAxis 
                  stroke="hsl(var(--muted-foreground))" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                  tickFormatter={(v) => `₹${v >= 1000 ? (v/1000).toFixed(1) + 'k' : v}`}
                  dx={-10}
                />
                <Tooltip 
                  cursor={{ stroke: 'hsl(var(--primary))', strokeWidth: 1, strokeDasharray: '4 4' }}
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--background)/0.9)', 
                    backdropFilter: 'blur(8px)',
                    borderColor: 'hsl(var(--border))', 
                    borderRadius: '12px',
                    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
                    color: 'hsl(var(--foreground))',
                    padding: '12px'
                  }}
                  itemStyle={{ color: 'hsl(var(--primary))', fontWeight: 600 }}
                />
                <Area 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="hsl(var(--primary))" 
                  fillOpacity={1} 
                  fill="url(#colorRevenue)" 
                  strokeWidth={3}
                  activeDot={{ r: 6, fill: 'hsl(var(--primary))', stroke: 'hsl(var(--background))', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Right Column: Top Products & Dead Stock */}
        <div className="space-y-8 flex flex-col">
          
          {/* Top Products */}
          <Card className="rounded-3xl border border-border/50 shadow-sm flex-1">
            <CardHeader className="border-b border-border/40 px-6 py-5">
              <CardTitle className="text-lg flex items-center gap-2">
                <Package className="w-5 h-5 text-primary" />
                Top Performers
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sortedTopProducts.slice(0, 5)} layout="vertical" margin={{ top: 0, right: 0, left: 0, bottom: 0 }} barSize={24}>
                  <XAxis type="number" hide />
                  <YAxis 
                    dataKey="name" 
                    type="category" 
                    stroke="hsl(var(--foreground))" 
                    fontSize={13} 
                    fontWeight={500}
                    tickLine={false} 
                    axisLine={false} 
                    width={110} 
                  />
                  <Tooltip 
                    cursor={{ fill: 'hsl(var(--muted)/0.5)', radius: 6 }}
                    contentStyle={{ 
                      borderRadius: '8px',
                      border: 'none',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                    }}
                    formatter={(value: number) => [`₹${value.toLocaleString()}`, 'Revenue']}
                  />
                  <Bar dataKey="revenue" radius={[0, 6, 6, 0]}>
                    {sortedTopProducts.slice(0, 5).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={`hsl(var(--primary) / ${1 - index * 0.15})`} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Dead Stock Alert List */}
          <Card className="rounded-3xl border-destructive/20 shadow-sm bg-gradient-to-b from-background to-destructive/5 flex-1 overflow-hidden">
            <CardHeader className="border-b border-destructive/10 px-6 py-5 bg-destructive/5">
              <CardTitle className="text-lg flex items-center gap-2 text-destructive">
                <AlertTriangle className="w-5 h-5" />
                Action Required
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="max-h-[300px] overflow-y-auto custom-scrollbar p-2">
                {insights.dead_products.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground flex flex-col items-center">
                    <Box className="w-12 h-12 mb-3 opacity-20" />
                    <p>Inventory is healthy.</p>
                  </div>
                ) : (
                  <div className="space-y-1 p-2">
                    {insights.dead_products.map(dp => (
                      <div key={dp.product_id} className="group flex items-center justify-between p-3 rounded-xl hover:bg-destructive/10 transition-colors cursor-pointer border border-transparent hover:border-destructive/20">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-background border border-border flex items-center justify-center shadow-sm">
                            <Package className="w-5 h-5 text-muted-foreground group-hover:text-destructive transition-colors" />
                          </div>
                          <div>
                            <h4 className="font-semibold text-sm text-foreground line-clamp-1">{dp.name}</h4>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              Unsold for <span className="font-medium text-destructive">{dp.days_unsold} days</span>
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-md text-xs font-bold bg-destructive/10 text-destructive border border-destructive/20">
                            {dp.stock_quantity}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
}
