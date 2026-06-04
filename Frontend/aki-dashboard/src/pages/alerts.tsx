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

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-foreground tracking-tight">Stock Alerts</h1>
        <Button variant="outline" size="sm">Mark all as read</Button>
      </div>

      <div className="space-y-4">
        {isLoading ? (
          Array.from({length: 4}).map((_, i) => (
            <Card key={i}><CardContent className="p-4"><Skeleton className="h-12 w-full" /></CardContent></Card>
          ))
        ) : alerts?.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground bg-card border border-border rounded-lg border-dashed">
            <CheckCircle2 className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-medium">All clear</h3>
            <p>No active alerts at the moment.</p>
          </div>
        ) : (
          alerts?.map((alert) => {
            const product = productMap.get(alert.product_id) || productMap.get(String(alert.product_id));
            return (
              <Card key={alert.id} className={alert.is_resolved ? "opacity-75 bg-muted/30" : "border-l-4 border-l-destructive"}>
                <CardContent className="p-4 flex items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className={`mt-1 rounded-full p-2 ${alert.is_resolved ? 'bg-muted/10 text-muted-foreground' : 'bg-destructive/10 text-destructive'}`}>
                      <AlertTriangle className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">
                        {product ? product.name : `Product #${alert.product_id}`}
                      </h3>
                      <div className="text-sm text-muted-foreground mt-1">
                        <div>Current stock: <strong>{product?.stock_quantity ?? '—'}</strong></div>
                        <div>Threshold: <strong>{alert.threshold}</strong></div>
                        <div className="flex items-center gap-2 mt-1 text-xs">
                          <Clock className="h-3 w-3" />
                          {(() => {
                            try {
                              const raw = alert.created_at;
                              const dt = typeof raw === 'string' ? parseISO(raw) : new Date(raw);
                              return isValid(dt) ? format(dt, 'MMM dd, HH:mm') : '-';
                            } catch (e) {
                              return '-';
                            }
                          })()}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {alert.is_resolved ? (
                      <Badge>Resolved</Badge>
                    ) : (
                      <Button size="sm" onClick={async () => {
                        try {
                          await resolveAlert.mutateAsync(alert.id);
                          toast({ title: 'Alert resolved' });
                        } catch (err: any) {
                          toast({ title: err?.message || 'Failed to resolve alert', variant: 'destructive' });
                        }
                      }}>Resolve</Button>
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
