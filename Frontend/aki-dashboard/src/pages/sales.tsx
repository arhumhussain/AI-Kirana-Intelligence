import { useSales, useCreateSale, useProducts } from "../hooks/queries";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Download, DollarSign, ShoppingBag, ArrowUpRight, Search } from "lucide-react";
import { format, parseISO, isValid } from "date-fns";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

export default function Sales() {
  const { data: sales, isLoading: isSalesLoading } = useSales();
  const { data: products = [], isLoading: isProductsLoading } = useProducts();
  const createSale = useCreateSale();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  
  const [productId, setProductId] = useState<number | "">("");
  const [quantity, setQuantity] = useState<number | "">("");
  const [unitPrice, setUnitPrice] = useState<number | "">("");
  const [productSearch, setProductSearch] = useState("");

  const productMap = useMemo(() => {
    const map = new Map<number, { name: string; price: number; unit: string }>();
    products.forEach((p) => {
      map.set(Number(p.id), { name: p.name, price: p.price, unit: p.unit || "unit" });
    });
    return map;
  }, [products]);

  const filteredProducts = useMemo(() => {
    if (!productSearch) return products;
    const q = productSearch.toLowerCase();
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.category && p.category.toLowerCase().includes(q))
    );
  }, [products, productSearch]);

  const selectedProductDetails = useMemo(() => {
    if (!productId) return null;
    return products.find((p) => Number(p.id) === Number(productId)) || null;
  }, [productId, products]);

  const handleProductSelect = (id: number) => {
    setProductId(id);
    const prod = products.find((p) => Number(p.id) === id);
    if (prod) {
      setUnitPrice(prod.price);
    }
  };

  const calculatedTotal = useMemo(() => {
    if (!quantity || !unitPrice) return 0;
    return Number(quantity) * Number(unitPrice);
  }, [quantity, unitPrice]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productId || !quantity || !unitPrice) {
      toast({ title: "Please fill all fields", variant: "destructive" });
      return;
    }
    
    if (selectedProductDetails && selectedProductDetails.stock_quantity < Number(quantity)) {
      if (!confirm(`Warning: Stock quantity is only ${selectedProductDetails.stock_quantity}. Record anyway?`)) {
        return;
      }
    }

    try {
      await createSale.mutateAsync({
        product_id: Number(productId),
        quantity_sold: Number(quantity),
        unit_price: Number(unitPrice),
        total_amount: calculatedTotal,
      });
      toast({ title: "Sale recorded successfully!" });
      setOpen(false);
      setProductId("");
      setQuantity("");
      setUnitPrice("");
      setProductSearch("");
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
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; padding: 30px; background-color: #fafafa; color: #1e293b; }
          .header { margin-bottom: 30px; border-bottom: 2px solid #e2e8f0; padding-bottom: 20px; }
          h2 { margin: 0; color: #0f172a; font-weight: 800; font-size: 28px; }
          .meta { font-size: 14px; color: #64748b; margin-top: 5px; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); }
          th, td { padding: 14px 16px; text-align: left; border-bottom: 1px solid #f1f5f9; }
          th { background: #f8fafc; font-weight: 700; text-transform: uppercase; font-size: 11px; tracking: 0.05em; color: #475569; }
          tr:last-child td { border-bottom: none; }
          .right { text-align: right; }
          .bold { font-weight: 700; color: #0f172a; }
        </style>
      </head>
      <body>
        <div class="header">
          <h2>Kirana Intelligence Sales Summary</h2>
          <div class="meta">Exported on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}</div>
        </div>
        <table>
          <thead>
            <tr><th>Date</th><th>Product</th><th>Quantity</th><th>Unit Price</th><th class="right">Total Amount</th></tr>
          </thead>
          <tbody>
            ${data
              .map((s) => {
                const raw = s.timestamp ?? s.created_at ?? "";
                let dateStr = "-";
                try {
                  const dt = typeof raw === "string" ? parseISO(raw) : new Date(raw);
                  if (isValid(dt)) {
                    dateStr = format(dt, "dd MMM yyyy, HH:mm");
                  }
                } catch (e) {}
                const pInfo = productMap.get(Number(s.product_id));
                const pName = pInfo ? pInfo.name : `Product #${s.product_id}`;
                return `
                  <tr>
                    <td>${dateStr}</td>
                    <td class="bold">${pName}</td>
                    <td>${s.quantity_sold} ${pInfo?.unit || "unit"}</td>
                    <td>₹${s.unit_price}</td>
                    <td class="right bold">₹${s.total_amount}</td>
                  </tr>
                `;
              })
              .join("")}
          </tbody>
        </table>
      </body>
      </html>
    `;

    const w = window.open("", "_blank");
    if (!w) {
      alert("Unable to open print window — please allow popups.");
      return;
    }
    w.document.open();
    w.document.write(html);
    w.document.close();
    w.focus();
    setTimeout(() => {
      w.print();
    }, 500);
  };

  const totalSalesRevenue = useMemo(() => {
    if (!sales) return 0;
    return sales.reduce((acc, curr) => acc + (curr.total_amount || 0), 0);
  }, [sales]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-10 text-slate-800 dark:text-slate-100">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">Sales Register</h1>
          <p className="text-slate-600 dark:text-slate-200 text-sm mt-1">Record store sales transactions and print summaries.</p>
        </div>
        <div className="flex gap-3 w-full sm:w-auto">
          <Button 
            variant="outline" 
            onClick={() => exportSalesPdf(sales)}
            className="flex-1 sm:flex-initial rounded-xl border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
          >
            <Download className="mr-2 h-4 w-4" /> Export Register
          </Button>
          <Button 
            onClick={() => setOpen(true)}
            className="flex-1 sm:flex-initial rounded-xl px-5 h-11 font-bold bg-gradient-to-r from-primary to-indigo-600 hover:from-primary/90 hover:to-indigo-500 text-white shadow-lg shadow-primary/20 transition-all duration-200 cursor-pointer"
          >
            <Plus className="mr-2 h-5 w-5" /> Record Sale
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white/60 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/80 backdrop-blur-xl p-5 rounded-2xl flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-300 tracking-wider">Total Sales Amount</div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">₹{totalSalesRevenue.toLocaleString()}</div>
          </div>
        </div>

        <div className="bg-white/60 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/80 backdrop-blur-xl p-5 rounded-2xl flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-300 tracking-wider">Total Transactions</div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">{sales?.length || 0}</div>
          </div>
        </div>

        <div className="bg-white/60 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/80 backdrop-blur-xl p-5 rounded-2xl flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
            <ArrowUpRight className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-300 tracking-wider">Avg. Basket Size</div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">
              ₹{sales?.length ? Math.round(totalSalesRevenue / sales.length).toLocaleString() : 0}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white/60 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/80 backdrop-blur-xl rounded-3xl overflow-hidden shadow-lg">
        <Table>
          <TableHeader className="bg-slate-50/50 dark:bg-slate-950/40 border-b border-slate-200 dark:border-slate-855">
            <TableRow className="border-b-0 hover:bg-transparent">
              <TableHead className="text-slate-700 dark:text-slate-200 font-bold h-12">Date/Time</TableHead>
              <TableHead className="text-slate-700 dark:text-slate-200 font-bold h-12">Product Details</TableHead>
              <TableHead className="text-slate-700 dark:text-slate-200 font-bold h-12 text-right">Quantity</TableHead>
              <TableHead className="text-slate-700 dark:text-slate-200 font-bold h-12 text-right">Unit Price</TableHead>
              <TableHead className="text-slate-900 dark:text-white font-black h-12 text-right">Total amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isSalesLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i} className="hover:bg-transparent border-b border-slate-100 dark:border-slate-900/40">
                  <TableCell><Skeleton className="h-4 w-[120px] bg-slate-200 dark:bg-slate-850" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-[220px] bg-slate-200 dark:bg-slate-850" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-[60px] ml-auto bg-slate-200 dark:bg-slate-850" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-[80px] ml-auto bg-slate-200 dark:bg-slate-850" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-[85px] ml-auto bg-slate-200 dark:bg-slate-850" /></TableCell>
                </TableRow>
              ))
            ) : sales?.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={5} className="h-40 text-center text-slate-500 dark:text-slate-300">
                  <ShoppingBag className="w-10 h-10 mx-auto opacity-10 mb-2" />
                  No transactions recorded today.
                </TableCell>
              </TableRow>
            ) : (
              sales?.map((sale) => {
                const prodInfo = productMap.get(Number(sale.product_id));
                const nameStr = prodInfo ? prodInfo.name : `Product #${sale.product_id}`;

                return (
                  <TableRow key={sale.id} className="hover:bg-slate-100/50 dark:hover:bg-slate-800/10 border-b border-slate-100 dark:border-slate-900/40 transition-colors">
                    <TableCell className="text-slate-650 dark:text-slate-300 text-xs whitespace-nowrap">
                      {(() => {
                        try {
                          const raw = (sale as any).timestamp ?? (sale as any).created_at;
                          const dt = typeof raw === "string" ? parseISO(raw) : new Date(raw);
                          return isValid(dt) ? format(dt, "dd MMM yyyy, HH:mm") : "-";
                        } catch (e) {
                          return "-";
                        }
                      })()}
                    </TableCell>
                    <TableCell>
                      <div className="font-bold text-slate-900 dark:text-slate-100">{nameStr}</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-widest mt-0.5 font-bold">ID: {sale.product_id}</div>
                    </TableCell>
                    <TableCell className="text-right text-slate-800 dark:text-slate-200 font-semibold">
                      {sale.quantity_sold} <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold">{prodInfo?.unit || "unit"}</span>
                    </TableCell>
                    <TableCell className="text-right text-slate-800 dark:text-slate-200 font-semibold">₹{sale.unit_price}</TableCell>
                    <TableCell className="text-right font-black text-primary text-sm">₹{sale.total_amount}</TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 backdrop-blur-2xl rounded-3xl max-w-md w-[95vw]">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black text-slate-900 dark:text-white">Record Transaction</DialogTitle>
            <DialogDescription className="text-slate-500 dark:text-slate-400 font-medium">Select product and record checkout quantity.</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 py-3">
            <div className="space-y-1.5">
              <Label className="text-slate-700 dark:text-slate-200 text-xs font-semibold">Select Product</Label>
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Type product name to filter..."
                  className="pl-9 bg-slate-50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-855 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-655 focus-visible:ring-primary h-10"
                />
              </div>

              <div className="border border-slate-200 dark:border-slate-855 rounded-xl bg-slate-50 dark:bg-slate-950/40 p-2 max-h-[140px] overflow-y-auto custom-scrollbar mt-1.5 space-y-1">
                {isProductsLoading ? (
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 p-2 font-bold">Loading catalog items...</div>
                ) : filteredProducts.length === 0 ? (
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 p-2 font-bold">No matching products.</div>
                ) : (
                  filteredProducts.map((p) => {
                    const isSel = Number(productId) === Number(p.id);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => handleProductSelect(Number(p.id))}
                        className={`w-full flex items-center justify-between text-left px-3 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                          isSel 
                            ? "bg-primary text-white font-bold" 
                            : "hover:bg-slate-100 dark:hover:bg-slate-800/40 text-slate-700 dark:text-slate-200"
                        }`}
                      >
                        <span className="truncate max-w-[200px]">{p.name}</span>
                        <span className="opacity-90 font-bold">₹{p.price}</span>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {selectedProductDetails && (
              <div className="bg-slate-50 dark:bg-slate-950/20 border border-slate-200 dark:border-slate-850 rounded-xl p-3 flex justify-between items-center text-xs">
                <div>
                  <div className="font-bold text-slate-900 dark:text-slate-100">Selected: {selectedProductDetails.name}</div>
                  <div className="text-[10px] text-slate-550 dark:text-slate-400 mt-0.5 font-bold">Current Stock: {selectedProductDetails.stock_quantity} {selectedProductDetails.unit || "unit"}</div>
                </div>
                <span className="bg-primary/20 text-primary-foreground px-2.5 py-0.5 rounded font-black border border-primary/30">₹{selectedProductDetails.price}</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label className="text-slate-700 dark:text-slate-200 text-xs font-semibold">Quantity</Label>
                <Input 
                  type="number" 
                  value={quantity as any} 
                  onChange={(e) => setQuantity(e.target.value ? Number(e.target.value) : "")}
                  placeholder="Units sold"
                  className="bg-slate-50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-850 rounded-xl text-slate-900 dark:text-slate-100 focus-visible:ring-primary h-10"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-slate-700 dark:text-slate-200 text-xs font-semibold">Unit Price (₹)</Label>
                <Input 
                  type="number" 
                  value={unitPrice as any} 
                  onChange={(e) => setUnitPrice(e.target.value ? Number(e.target.value) : "")}
                  placeholder="Sales rate"
                  className="bg-slate-50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-850 rounded-xl text-slate-900 dark:text-slate-100 focus-visible:ring-primary h-10"
                />
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-950/30 border border-slate-200 dark:border-slate-850 rounded-xl p-3 flex justify-between items-center text-sm">
              <span className="font-bold text-slate-700 dark:text-slate-300">Total Bill:</span>
              <span className="font-black text-slate-900 dark:text-white text-lg">₹{calculatedTotal.toLocaleString()}</span>
            </div>

            <DialogFooter className="border-t border-slate-200 dark:border-slate-900/40 pt-4 gap-2">
              <Button variant="ghost" onClick={() => setOpen(false)} type="button" className="rounded-xl text-slate-550 hover:text-slate-900 dark:text-slate-350 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/80">
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={createSale.isLoading}
                className="rounded-xl px-6 font-bold bg-gradient-to-r from-primary to-indigo-600 hover:from-primary/95 text-white"
              >
                {createSale.isLoading ? "Recording..." : "Complete Check"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
