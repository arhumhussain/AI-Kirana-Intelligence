import { useReports } from "../hooks/queries";
import { apiRequest } from "../lib/api";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Download, Calendar, BarChart3 } from "lucide-react";

export default function Reports() {
  const { isLoading } = useReports();
  const { toast } = useToast();

  const handleDownload = async (title: string) => {
    try {
      // Helper function to download file directly without popup
      const downloadFile = (html: string, fileName: string) => {
        const element = document.createElement('a');
        const file = new Blob([html], { type: 'text/html' });
        element.href = URL.createObjectURL(file);
        element.download = `${fileName}.html`;
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
        URL.revokeObjectURL(element.href);
      };

      if (title.includes('Monthly Sales')) {
        const data = await apiRequest(`/analytics/inventory-insights?period_days=30&top_k=10&dead_k=10`);
        const html = `
          <html>
            <head>
              <title>${title}</title>
              <style>
                body { font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; padding: 40px; color: #1e293b; background-color: #f8fafc; max-width: 1000px; margin: 0 auto; }
                h1 { font-size: 28px; font-weight: 800; color: #0f172a; margin-bottom: 8px; }
                .meta-subtitle { font-size: 14px; color: #64748b; margin-bottom: 32px; }
                .row { display: flex; gap: 20px; margin-bottom: 32px; }
                .card { padding: 20px; border-radius: 16px; background: #ffffff; border: 1px solid #e2e8f0; flex: 1; box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.05); }
                .card-title { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b; margin-bottom: 6px; }
                .card-val { font-size: 24px; font-weight: 800; color: #0f172a; }
                .section-title { font-size: 18px; font-weight: 700; color: #0f172a; margin-top: 40px; margin-bottom: 16px; }
                table { width: 100%; border-collapse: collapse; background: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0; }
                th, td { padding: 14px 16px; text-align: left; font-size: 14px; }
                th { background: #f1f5f9; color: #475569; font-weight: 600; border-bottom: 1px solid #e2e8f0; }
                td { border-bottom: 1px solid #f1f5f9; color: #334155; }
                tr:last-child td { border-bottom: none; }
              </style>
            </head>
            <body>
              <h1>${title}</h1>
              <p class="meta-subtitle">Generated inventory intelligence report for the last 30 days.</p>
              <div class="row">
                <div class="card">
                  <div class="card-title">Total Sales</div>
                  <div class="card-val">${data.total_sales}</div>
                </div>
                <div class="card">
                  <div class="card-title">Total Revenue</div>
                  <div class="card-val">₹${Number(data.total_revenue).toFixed(2)}</div>
                </div>
                <div class="card">
                  <div class="card-title">Top Products</div>
                  <div class="card-val" style="font-size: 15px; font-weight: 600; margin-top: 4px;">
                    ${(data.top_products || []).slice(0, 3).map((p: any) => `${p.name} (${p.quantity_sold})`).join(', ') || '—'}
                  </div>
                </div>
              </div>
              <div class="section-title">Daily Sales Trend</div>
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th style="text-align: right">Sales Count</th>
                    <th style="text-align: right">Revenue Generated</th>
                  </tr>
                </thead>
                <tbody>
                  ${(data.monthly_trend || []).map((pt: any) => `
                    <tr>
                      <td>${new Date(pt.date).toLocaleDateString()}</td>
                      <td style="text-align:right">${pt.sales}</td>
                      <td style="text-align:right">₹${Number(pt.revenue).toFixed(2)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </body>
          </html>
        `;
        downloadFile(html, 'monthly-sales-report');
        toast({ title: 'Monthly Sales report downloaded' });
        return;
      }

      if (title.includes('Dead Stock')) {
        const data = await apiRequest(`/analytics/inventory-insights?period_days=90&deadstock_days=30&dead_k=50`);
        const html = `
          <html>
            <head>
              <title>${title}</title>
              <style>
                body { font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; padding: 40px; color: #1e293b; background-color: #f8fafc; max-width: 1000px; margin: 0 auto; }
                h1 { font-size: 28px; font-weight: 800; color: #0f172a; margin-bottom: 8px; }
                .meta-subtitle { font-size: 14px; color: #64748b; margin-bottom: 32px; }
                table { width: 100%; border-collapse: collapse; background: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0; }
                th, td { padding: 14px 16px; text-align: left; font-size: 14px; }
                th { background: #f1f5f9; color: #475569; font-weight: 600; border-bottom: 1px solid #e2e8f0; }
                td { border-bottom: 1px solid #f1f5f9; color: #334155; }
                tr:last-child td { border-bottom: none; }
              </style>
            </head>
            <body>
              <h1>${title}</h1>
              <p class="meta-subtitle">List of inventory items with no sales recorded in the last 30 days.</p>
              <table>
                <thead>
                  <tr>
                    <th>Product Name</th>
                    <th style="text-align: right">Days Unsold</th>
                    <th style="text-align: right">Remaining Stock</th>
                  </tr>
                </thead>
                <tbody>
                  ${(data.dead_products || []).map((p: any) => `
                    <tr>
                      <td>${p.name}</td>
                      <td style="text-align:right; font-weight: 650; color: #e11d48;">${p.days_unsold} days</td>
                      <td style="text-align:right">${p.stock_quantity} units</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </body>
          </html>
        `;
        downloadFile(html, 'dead-stock-report');
        toast({ title: 'Dead Stock report downloaded' });
        return;
      }

      // fallback
      const data = await apiRequest(`/reports/summary`).catch(() => null);
      const html = `
        <html>
          <head>
            <title>${title}</title>
            <style>
              body { font-family: sans-serif; padding: 30px; }
              pre { background: #f1f5f9; padding: 20px; border-radius: 8px; }
            </style>
          </head>
          <body>
            <h1>${title}</h1>
            <pre>${data ? JSON.stringify(data, null, 2) : 'No data available'}</pre>
          </body>
        </html>`;
      downloadFile(html, 'report');
      toast({ title: 'Report downloaded successfully' });
    } catch (err: any) {
      toast({ title: err?.message || 'Failed to download report', variant: 'destructive' });
    }
  };

  const mockReports = [
    { 
      title: "Monthly Sales Summary", 
      desc: "Detailed breakdown of all sales and daily revenue trends over the last 30 days.", 
      icon: BarChart3,
      theme: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-450 border-emerald-500/10 hover:bg-emerald-500 hover:text-white"
    },
    { 
      title: "Dead Stock Analysis", 
      desc: "List of items that haven't sold in the last 30 days with remaining stock details.", 
      icon: Calendar,
      theme: "bg-amber-500/10 text-amber-600 dark:text-amber-455 border-amber-500/10 hover:bg-amber-500 hover:text-white"
    },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Reports</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {isLoading ? (
          Array.from({ length: 2 }).map((_, i) => (
            <Card key={i} className="bg-white/60 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800/80 rounded-2xl shadow-sm">
              <CardContent className="p-6 space-y-4">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-10 w-2/3" />
              </CardContent>
            </Card>
          ))
        ) : (
          mockReports.map((report, i) => {
            const Icon = report.icon;
            return (
              <Card key={i} className="bg-white/60 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800/80 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group rounded-2xl overflow-hidden backdrop-blur-md flex flex-col justify-between">
                <CardHeader className="flex flex-row items-start gap-4 space-y-0 p-6">
                  <div className={`p-3.5 rounded-xl border transition-all duration-300 ${report.theme} shrink-0`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <CardTitle className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-primary transition-colors">{report.title}</CardTitle>
                    <CardDescription className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">{report.desc}</CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="flex justify-end pt-0 pb-6 px-6">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-gradient-to-r hover:from-primary hover:to-indigo-600 hover:text-white hover:border-transparent rounded-xl h-10 font-bold shadow-sm transition-all duration-200 cursor-pointer"
                    onClick={() => handleDownload(report.title)}
                  >
                    <Download className="mr-2 h-4 w-4" /> Download Report
                  </Button>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
