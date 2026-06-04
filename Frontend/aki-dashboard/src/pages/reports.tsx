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
                body{font-family:Arial,Helvetica,sans-serif;padding:24px;color:#111}
                .row{display:flex;gap:12px}
                .card{padding:12px;border-radius:8px;background:#f8fafc;flex:1}
                table{width:100%;border-collapse:collapse;margin-top:12px}
                th,td{border:1px solid #e6e9ee;padding:8px;text-align:left}
                th{background:#f1f5f9}
              </style>
            </head>
            <body>
              <h1>${title}</h1>
              <p>Generated report for the last 30 days.</p>
              <div class="row">
                <div class="card"><strong>Total Sales</strong><div>${data.total_sales}</div></div>
                <div class="card"><strong>Total Revenue</strong><div>₹${Number(data.total_revenue).toFixed(2)}</div></div>
                <div class="card"><strong>Top Products</strong><div>${(data.top_products || []).slice(0,3).map((p:any)=>`${p.name} (${p.quantity_sold})`).join(', ') || '—'}</div></div>
              </div>
              <h3 style="margin-top:16px">Daily trend</h3>
              <table>
                <thead><tr><th>Date</th><th>Sales</th><th>Revenue</th></tr></thead>
                <tbody>
                  ${(data.monthly_trend || []).map((pt:any) => `<tr><td>${new Date(pt.date).toLocaleDateString()}</td><td style="text-align:right">${pt.sales}</td><td style="text-align:right">₹${Number(pt.revenue).toFixed(2)}</td></tr>`).join('')}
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
              <style>body{font-family:Arial,Helvetica,sans-serif;padding:24px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #e6e9ee;padding:8px;text-align:left}th{background:#f1f5f9}</style>
            </head>
            <body>
              <h1>${title}</h1>
              <p>Products with no sales in the last 30 days.</p>
              <table>
                <thead><tr><th>Product</th><th>Days Unsold</th><th>Stock Quantity</th></tr></thead>
                <tbody>
                  ${(data.dead_products || []).map((p:any) => `<tr><td>${p.name}</td><td style="text-align:right">${p.days_unsold}</td><td style="text-align:right">${p.stock_quantity}</td></tr>`).join('')}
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
          <head><title>${title}</title></head>
          <body><h1>${title}</h1><pre>${data ? JSON.stringify(data, null, 2) : 'No data'}</pre></body>
        </html>`;
      downloadFile(html, 'report');
      toast({ title: 'Report downloaded successfully' });
    } catch (err: any) {
      toast({ title: err?.message || 'Failed to download report', variant: 'destructive' });
    }
  };
  const mockReports = [
    { title: "Monthly Sales Summary", desc: "Detailed breakdown of all sales over the last 30 days.", icon: BarChart3 },
    { title: "Dead Stock Analysis", desc: "List of items that haven't sold in 90+ days.", icon: Calendar },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-foreground tracking-tight">Reports</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {isLoading ? (
          Array.from({length: 4}).map((_, i) => (
            <Card key={i}><CardContent className="p-6"><Skeleton className="h-24 w-full" /></CardContent></Card>
          ))
        ) : (
          mockReports.map((report, i) => {
            const Icon = report.icon;
            return (
              <Card key={i} className="group">
                <CardHeader className="flex flex-row items-start gap-4 space-y-0">
                  <div className="bg-primary/10 p-3 rounded-lg text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                    <Icon className="h-6 w-6" />
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-lg">{report.title}</CardTitle>
                    <CardDescription className="mt-1">{report.desc}</CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="flex justify-end pt-0 pb-6 px-6">
                  <Button variant="outline" size="sm" className="w-full sm:w-auto" onClick={() => handleDownload(report.title)}>
                    <Download className="mr-2 h-4 w-4" /> Download PDF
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
