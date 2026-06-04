import { useSales, useCreateSale } from "../hooks/queries";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Download } from "lucide-react";
import { format, parseISO, isValid } from "date-fns";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

export default function Sales() {
  const { data: sales, isLoading } = useSales();
  const createSale = useCreateSale();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [productId, setProductId] = useState<number | "">("");
  const [quantity, setQuantity] = useState<number | "">("");
  const [unitPrice, setUnitPrice] = useState<number | "">("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productId || !quantity || !unitPrice) {
      toast({ title: "Please fill all fields", variant: "destructive" });
      return;
    }
    try {
      await createSale.mutateAsync({ product_id: Number(productId), quantity_sold: Number(quantity), unit_price: Number(unitPrice), total_amount: Number(quantity) * Number(unitPrice) });
      toast({ title: "Sale recorded" });
      setOpen(false);
      setProductId("");
      setQuantity("");
      setUnitPrice("");
    } catch (err: any) {
      toast({ title: err?.message || "Failed to record sale", variant: "destructive" });
    }
  };

  const exportSalesPdf = (rows: any[] | undefined) => {
    const data = rows || [];
    const html = `
      <html>
      <head>
        <title>Sales Export</title>
        <style>
          body { font-family: Arial, Helvetica, sans-serif; padding: 20px; }
          table { width: 100%; border-collapse: collapse; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          th { background: #f3f4f6; }
        </style>
      </head>
      <body>
        <h2>Sales Records</h2>
        <table>
          <thead>
            <tr><th>Date</th><th>Product</th><th>Quantity</th><th>Unit Price</th><th>Total</th></tr>
          </thead>
          <tbody>
            ${data
              .map((s) => {
                const raw = s.timestamp ?? s.created_at ?? '';
                let date = raw;
                try { date = typeof raw === 'string' ? raw : new Date(raw).toLocaleString(); } catch(e) {}
                return `<tr><td>${date}</td><td>${s.product_id}</td><td style="text-align:right">${s.quantity_sold}</td><td style="text-align:right">${s.unit_price}</td><td style="text-align:right">${s.total_amount}</td></tr>`;
              })
              .join('')}
          </tbody>
        </table>
      </body>
      </html>
    `;

    const w = window.open('', '_blank');
    if (!w) {
      alert('Unable to open print window — please allow popups.');
      return;
    }
    w.document.open();
    w.document.write(html);
    w.document.close();
    w.focus();
    // Give browser a moment to render then trigger print
    setTimeout(() => {
      w.print();
    }, 500);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-foreground tracking-tight">Sales Records</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => exportSalesPdf(sales)}><Download className="mr-2 h-4 w-4" /> Export</Button>
          <Button onClick={() => setOpen(true)}><Plus className="mr-2 h-4 w-4" /> Record Sale</Button>
        </div>
      </div>

      <div className="bg-card border border-border rounded-lg overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Product</TableHead>
              <TableHead className="text-right">Quantity</TableHead>
              <TableHead className="text-right">Unit Price</TableHead>
              <TableHead className="text-right font-bold">Total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({length: 5}).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-[120px]" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-[200px]" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-[60px] ml-auto" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-[80px] ml-auto" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-[80px] ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : sales?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                  No sales recorded.
                </TableCell>
              </TableRow>
            ) : (
              sales?.map((sale) => (
                <TableRow key={sale.id}>
                  <TableCell className="text-muted-foreground whitespace-nowrap">
                    {(() => {
                      try {
                        const raw = (sale as any).timestamp ?? (sale as any).created_at;
                        const dt = typeof raw === 'string' ? parseISO(raw) : new Date(raw);
                        return isValid(dt) ? format(dt, 'dd MMM yyyy, HH:mm') : '-';
                      } catch (e) {
                        return '-';
                      }
                    })()}
                  </TableCell>
                  <TableCell className="font-medium">{sale.product_id}</TableCell>
                  <TableCell className="text-right">{sale.quantity_sold}</TableCell>
                  <TableCell className="text-right">₹{sale.unit_price}</TableCell>
                  <TableCell className="text-right font-bold text-primary">₹{sale.total_amount}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="w-[420px]">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Product ID</Label>
              <Input value={productId as any} onChange={(e) => setProductId(e.target.value ? Number(e.target.value) : "")} />
            </div>

            <div>
              <Label>Quantity</Label>
              <Input type="number" value={quantity as any} onChange={(e) => setQuantity(e.target.value ? Number(e.target.value) : "")} />
            </div>

            <div>
              <Label>Unit Price</Label>
              <Input type="number" value={unitPrice as any} onChange={(e) => setUnitPrice(e.target.value ? Number(e.target.value) : "")} />
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setOpen(false)} type="button">Cancel</Button>
              <Button type="submit" disabled={createSale.isLoading}>{createSale.isLoading ? 'Saving...' : 'Save'}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
