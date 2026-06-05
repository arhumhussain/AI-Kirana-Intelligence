import { useAlerts, useResolveAlert, useProducts } from "../hooks/queries";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import { format, parseISO, isValid } from "date-fns";
import { useToast } from "@/hooks/use-toast";

export default function Alerts() {
  const { data: alerts, isLoading } = useAlerts();
  const { data: products } = useProducts();
  const resolveAlert = useResolveAlert();
  const { toast } = useToast();

  const productMap = new Map<string | number, any>();
  (products || []).forEach((p: any) => productMap.set(p.id, p));

  const unresolvedCount = alerts?.filter(a => !a.is_resolved).length || 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Stock Alerts</h1>
          {unresolvedCount > 0 && (
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-500/10 dark:bg-rose-500/20 text-rose-600 dark:text-rose-450 animate-pulse">
              {unresolvedCount} Active
            </span>
          )}
        </div>
        <Button 
          variant="outline" 
          size="sm"
          className="border-slate-200 dark:border-slate-800 text-slate-650 dark:text-slate-355 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-white rounded-xl h-9 cursor-pointer"
        >
          Mark all as read
        </Button>
      </div>

      <div className="space-y-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="bg-white/60 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800/80 rounded-2xl shadow-sm">
              <CardContent className="p-4 flex items-center gap-4">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-1/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </CardContent>
            </Card>
          ))
        ) : alerts?.length === 0 ? (
          <div className="p-12 text-center text-slate-500 dark:text-slate-400 bg-white/40 dark:bg-slate-900/20 border border-slate-200 dark:border-slate-800/80 rounded-2xl border-dashed backdrop-blur-md">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500 dark:text-emerald-450 mb-4 opacity-80" />
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">All clear</h3>
            <p className="text-sm mt-1">No active stock alerts at the moment.</p>
          </div>
        ) : (
          alerts?.map((alert) => {
            const product = productMap.get(alert.product_id) || productMap.get(String(alert.product_id));
            const isCritical = (product?.stock_quantity ?? 0) <= (alert.threshold / 2);
            return (
              <Card 
                key={alert.id} 
                className={`transition-all duration-300 rounded-2xl border overflow-hidden backdrop-blur-md ${
                  alert.is_resolved 
                    ? "opacity-60 bg-slate-50/45 dark:bg-slate-900/10 border-slate-100 dark:border-slate-900/40 shadow-none" 
                    : isCritical
                      ? "border-l-4 border-l-rose-500 bg-white/80 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800/70 shadow-sm hover:shadow-md hover:scale-[1.01]"
                      : "border-l-4 border-l-amber-500 bg-white/80 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800/70 shadow-sm hover:shadow-md hover:scale-[1.01]"
                }`}
              >
                <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className={`mt-0.5 rounded-xl p-2.5 shrink-0 ${
                      alert.is_resolved 
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-450 dark:text-slate-500' 
                        : isCritical
                          ? 'bg-rose-500/10 text-rose-505 dark:text-rose-400 ring-4 ring-rose-500/5'
                          : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 ring-4 ring-amber-500/5'
                    }`}>
                      <AlertTriangle className="h-5 w-5" />
                    </div>
                    
                    <div className="space-y-1">
                      <h3 className="font-bold text-slate-900 dark:text-white text-base">
                        {product ? product.name : `Product #${alert.product_id}`}
                      </h3>
                      
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-500 dark:text-slate-400">
                        <div className="flex items-center gap-1.5">
                          <span>Stock:</span>
                          <span className={`font-bold ${
                            alert.is_resolved 
                              ? 'text-slate-700 dark:text-slate-350' 
                              : isCritical 
                                ? 'text-rose-600 dark:text-rose-400' 
                                : 'text-amber-600 dark:text-amber-400'
                          }`}>
                            {product?.stock_quantity ?? '—'}
                          </span>
                        </div>
                        <div className="h-1.5 w-1.5 rounded-full bg-slate-300 dark:bg-slate-750 hidden sm:block" />
                        <div className="flex items-center gap-1.5">
                          <span>Threshold:</span>
                          <span className="font-semibold text-slate-750 dark:text-slate-300">{alert.threshold}</span>
                        </div>
                        <div className="h-1.5 w-1.5 rounded-full bg-slate-300 dark:bg-slate-750 hidden sm:block" />
                        <div className="flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500">
                          <Clock className="h-3.5 w-3.5 shrink-0" />
                          <span>
                            {(() => {
                              try {
                                const raw = alert.created_at;
                                const dt = typeof raw === 'string' ? parseISO(raw) : new Date(raw);
                                return isValid(dt) ? format(dt, 'MMM dd, HH:mm') : '-';
                              } catch (e) {
                                return '-';
                              }
                            })()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 self-end sm:self-center">
                    {alert.is_resolved ? (
                      <Badge className="bg-emerald-500/10 hover:bg-emerald-500/15 text-emerald-600 dark:text-emerald-450 border border-emerald-500/20 font-bold px-2.5 py-0.5 rounded-lg shadow-none">
                        Resolved
                      </Badge>
                    ) : (
                      <Button 
                        size="sm" 
                        onClick={async () => {
                          try {
                            await resolveAlert.mutateAsync(alert.id);
                            toast({ title: 'Alert resolved' });
                          } catch (err: any) {
                            toast({ title: err?.message || 'Failed to resolve alert', variant: 'destructive' });
                          }
                        }}
                        className="bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:hover:bg-slate-100 dark:text-slate-900 rounded-xl px-4 py-2 font-bold shadow-sm hover:scale-[1.03] active:scale-[0.97] transition-all cursor-pointer text-xs"
                      >
                        Resolve
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
