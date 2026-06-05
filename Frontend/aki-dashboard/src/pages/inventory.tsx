import { useState, useEffect } from "react";
import { useProducts, useDeleteProduct, useUpdateProduct, useCreateProduct } from "../hooks/queries";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Plus, Filter, AlertCircle, Trash2, Edit2, Package } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";

export default function Inventory() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [lowStock, setLowStock] = useState(false);
  
  const { data: products, isLoading } = useProducts(debouncedSearch, "", lowStock);
  const deleteProduct = useDeleteProduct();
  const updateProduct = useUpdateProduct();
  const createProduct = useCreateProduct();
  const { toast } = useToast();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);

  const [form, setForm] = useState<any>({
    name: "",
    description: "",
    price: 0,
    stock_quantity: 0,
    category: "",
    unit: "unit",
    image_url: "",
    is_active: true,
  });

  useEffect(() => {
    if (editing) {
      setForm({
        name: editing.name || "",
        description: editing.description || "",
        price: editing.price || 0,
        stock_quantity: editing.stock_quantity || 0,
        category: editing.category || "",
        unit: editing.unit || "unit",
        image_url: editing.image_url || "",
        is_active: editing.is_active ?? true,
      });
    } else {
      setForm({
        name: "",
        description: "",
        price: 0,
        stock_quantity: 0,
        category: "",
        unit: "unit",
        image_url: "",
        is_active: true,
      });
    }
  }, [editing]);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => clearTimeout(handler);
  }, [search]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev: any) => ({ ...prev, image_url: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    if (!form.name.trim()) {
      toast({ title: "Product name is required", variant: "destructive" });
      return;
    }
    if (form.price < 0) {
      toast({ title: "Price cannot be negative", variant: "destructive" });
      return;
    }

    if (editing) {
      updateProduct.mutate(
        { id: Number(editing.id), data: form },
        {
          onSuccess: () => {
            toast({ title: "Product updated successfully" });
            setIsDialogOpen(false);
            setEditing(null);
          },
          onError: (err: any) => {
            toast({ title: err?.message || "Failed to update product", variant: "destructive" });
          }
        }
      );
    } else {
      createProduct.mutate(form, {
        onSuccess: () => {
          toast({ title: "Product created successfully" });
          setIsDialogOpen(false);
        },
        onError: (err: any) => {
          toast({ title: err?.message || "Failed to create product", variant: "destructive" });
        }
      });
    }
  };

  const handleDelete = (product: any) => {
    if (!confirm(`Are you sure you want to delete ${product.name}?`)) return;
    deleteProduct.mutate(Number(product.id), {
      onSuccess: () => {
        toast({ title: "Product deleted" });
      },
      onError: (err: any) => {
        toast({ title: err?.message || "Failed to delete product", variant: "destructive" });
      }
    });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-10 text-slate-800 dark:text-slate-100">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">Inventory Management</h1>
          <p className="text-slate-600 dark:text-slate-200 text-sm mt-1">Add, edit, or track stocks of your catalog items.</p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) setEditing(null);
        }}>
          <DialogTrigger asChild>
            <Button className="shrink-0 rounded-xl px-5 h-11 font-bold bg-gradient-to-r from-primary to-indigo-600 hover:from-primary/90 hover:to-indigo-500 text-white shadow-lg shadow-primary/20 transition-all duration-200 cursor-pointer">
              <Plus className="mr-2 h-5 w-5" /> Add Product
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 backdrop-blur-2xl rounded-3xl max-w-lg w-[95vw]">
            <DialogHeader>
              <DialogTitle className="text-2xl font-black text-slate-900 dark:text-white">{editing ? "Edit Product" : "Add New Product"}</DialogTitle>
              <DialogDescription className="text-slate-500 dark:text-slate-400 font-medium">
                {editing ? "Modify the product details below." : "Enter product specifications to add it to your store catalog."}
              </DialogDescription>
            </DialogHeader>
            
            <div className="grid grid-cols-1 gap-4 py-4 max-h-[70vh] overflow-y-auto px-1 custom-scrollbar">
              <div className="space-y-1">
                <Label className="text-slate-700 dark:text-slate-300 text-xs font-semibold">Product Name</Label>
                <Input 
                  value={form.name} 
                  onChange={(e) => setForm({...form, name: e.target.value})} 
                  placeholder="e.g. Basmati Rice 5kg"
                  className="bg-slate-50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600 focus-visible:ring-primary"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-slate-700 dark:text-slate-300 text-xs font-semibold">Description</Label>
                <Textarea 
                  value={form.description} 
                  onChange={(e) => setForm({...form, description: e.target.value})} 
                  placeholder="Describe the product size, brand, or packing..."
                  className="bg-slate-50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600 focus-visible:ring-primary min-h-[70px]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-slate-700 dark:text-slate-300 text-xs font-semibold">Price (₹)</Label>
                  <Input 
                    type="number" 
                    value={String(form.price)} 
                    onChange={(e) => setForm({...form, price: parseFloat(e.target.value) || 0})}
                    className="bg-slate-50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus-visible:ring-primary"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-slate-700 dark:text-slate-300 text-xs font-semibold">Stock Quantity</Label>
                  <Input 
                    type="number" 
                    value={String(form.stock_quantity)} 
                    onChange={(e) => setForm({...form, stock_quantity: parseInt(e.target.value, 10) || 0})}
                    className="bg-slate-50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus-visible:ring-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-slate-700 dark:text-slate-300 text-xs font-semibold">Category</Label>
                  <Input 
                    value={form.category} 
                    onChange={(e) => setForm({...form, category: e.target.value})} 
                    placeholder="e.g. Grocery, Dairy"
                    className="bg-slate-50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600 focus-visible:ring-primary"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-slate-700 dark:text-slate-300 text-xs font-semibold">Unit</Label>
                  <Input 
                    value={form.unit} 
                    onChange={(e) => setForm({...form, unit: e.target.value})} 
                    placeholder="e.g. packet, kg, pc"
                    className="bg-slate-50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus-visible:ring-primary"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-slate-700 dark:text-slate-300 text-xs font-semibold">Image Asset</Label>
                <div className="flex gap-2">
                  <Input 
                    value={form.image_url} 
                    onChange={(e) => setForm({...form, image_url: e.target.value})} 
                    placeholder="Paste image URL here..."
                    className="bg-slate-50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-850 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600 focus-visible:ring-primary flex-1"
                  />
                </div>
                <div className="relative mt-2 flex items-center justify-center border border-dashed border-slate-200 dark:border-slate-800 hover:border-slate-350 dark:hover:border-slate-700 transition-colors rounded-xl p-4 bg-slate-50 dark:bg-slate-950/20 cursor-pointer">
                  <input type="file" accept="image/*" onChange={handleFileChange} className="absolute inset-0 opacity-0 cursor-pointer" />
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Or click here to upload an image file</span>
                </div>
              </div>

              {form.image_url && (
                <div className="relative h-36 w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
                  <img src={form.image_url} alt="preview" className="h-full w-full object-cover" />
                  <div className="absolute top-2 right-2 px-2 py-1 rounded bg-black/60 text-[10px] font-bold text-white backdrop-blur">Preview</div>
                </div>
              )}

              <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-950/30 border border-slate-200 dark:border-slate-850 p-3 rounded-xl">
                <Checkbox id="is-active" checked={form.is_active} onCheckedChange={(v) => setForm({...form, is_active: Boolean(v)})} className="border-slate-300 dark:border-slate-700 data-[state=checked]:bg-primary data-[state=checked]:border-primary" />
                <div className="grid gap-1.5 leading-none">
                  <Label htmlFor="is-active" className="text-sm font-semibold text-slate-800 dark:text-slate-200 cursor-pointer">Active in Storefront</Label>
                  <p className="text-xs text-slate-550 dark:text-slate-400">Uncheck to hide this item from inventory alerts and chatbot lists.</p>
                </div>
              </div>
            </div>

            <DialogFooter className="border-t border-slate-200 dark:border-slate-900/40 pt-4 gap-2">
              <Button variant="ghost" className="rounded-xl text-slate-600 dark:text-slate-350 hover:bg-slate-100 dark:hover:bg-slate-800/80" onClick={() => { setIsDialogOpen(false); setEditing(null); }}>
                Cancel
              </Button>
              <Button 
                onClick={handleSave}
                className="rounded-xl px-6 font-bold bg-gradient-to-r from-primary to-indigo-600 hover:from-primary/95 text-white"
              >
                Save Changes
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-end sm:items-center bg-white/60 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/80 backdrop-blur-xl p-4 rounded-2xl shadow-sm">
        <div className="relative flex-1 w-full max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-300" />
          <Input 
            placeholder="Search products by name or category..." 
            className="pl-9 bg-slate-50 dark:bg-slate-950/40 border-slate-200 dark:border-slate-800/80 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-450 dark:placeholder:text-slate-600 focus-visible:ring-primary"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto">
          <div className="flex items-center space-x-2.5">
            <Switch id="low-stock" checked={lowStock} onCheckedChange={setLowStock} className="data-[state=checked]:bg-destructive" />
            <Label htmlFor="low-stock" className="flex items-center gap-2 cursor-pointer text-sm font-bold text-slate-700 dark:text-slate-200">
              <AlertCircle className="h-4 w-4 text-destructive" /> Low Stock Only
            </Label>
          </div>
          <Button variant="outline" size="sm" className="rounded-xl border-slate-200 dark:border-slate-850 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white">
            <Filter className="mr-2 h-4 w-4" /> Filter
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {isLoading ? (
          Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="bg-white/60 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 space-y-4">
              <Skeleton className="h-44 w-full rounded-2xl bg-slate-200 dark:bg-slate-850" />
              <Skeleton className="h-5 w-3/4 bg-slate-200 dark:bg-slate-850" />
              <Skeleton className="h-4 w-1/2 bg-slate-200 dark:bg-slate-850" />
            </div>
          ))
        ) : products?.length === 0 ? (
          <div className="col-span-full py-16 text-center text-slate-500 dark:text-slate-355 bg-white/60 dark:bg-slate-900/20 border border-slate-200 dark:border-slate-800/80 border-dashed rounded-3xl flex flex-col items-center justify-center gap-3">
            <Package className="w-12 h-12 opacity-20 text-slate-400" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">No Products Found</h3>
            <p className="text-sm max-w-sm text-slate-600 dark:text-slate-300">Try modifying your search or filters to see store catalog items.</p>
          </div>
        ) : (
          <AnimatePresence>
            {products?.map((product, idx) => {
              const isLow = product.stock_quantity < 10;
              const isOutOfStock = product.stock_quantity <= 0;

              return (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.04 }}
                  className="group bg-white/60 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/60 hover:border-slate-300 dark:hover:border-slate-700/80 rounded-3xl overflow-hidden shadow-md hover:shadow-lg transition-all duration-300 flex flex-col h-full"
                >
                  <div className="h-44 bg-slate-100 dark:bg-slate-950/60 overflow-hidden relative border-b border-b-slate-100 dark:border-b-slate-900/40">
                    {product.image_url ? (
                      <img 
                        src={product.image_url} 
                        alt={product.name} 
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" 
                      />
                    ) : (
                      <div className="h-full w-full flex flex-col items-center justify-center text-slate-400 gap-1">
                        <Package className="w-10 h-10 stroke-[1.5]" />
                        <span className="text-[10px] uppercase font-bold tracking-wider">No Image</span>
                      </div>
                    )}
                    
                    <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
                      <span className="px-2.5 py-1 rounded-lg text-[10px] font-black tracking-wide bg-white/95 dark:bg-slate-900/90 text-slate-800 dark:text-white border border-slate-200 dark:border-slate-800/40 backdrop-blur uppercase">
                        {product.category || "General"}
                      </span>
                    </div>

                    <div className="absolute top-3 right-3 z-10">
                      {isOutOfStock ? (
                        <span className="px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-600 dark:text-rose-350 border border-rose-550/30 text-[10px] font-black uppercase tracking-wider backdrop-blur">
                          Out of stock
                        </span>
                      ) : isLow ? (
                        <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-600 dark:text-amber-300 border border-amber-550/30 text-[10px] font-black uppercase tracking-wider backdrop-blur">
                          Low Stock
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-550/30 text-[10px] font-black uppercase tracking-wider backdrop-blur">
                          In Stock
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start gap-2">
                        <h3 className="font-extrabold text-base text-slate-900 dark:text-white tracking-tight line-clamp-1 group-hover:text-primary transition-colors">
                          {product.name}
                        </h3>
                        <div className="font-black text-slate-900 dark:text-white text-base shrink-0">
                          ₹{product.price}
                        </div>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 text-xs mt-1.5 line-clamp-2 h-8 font-medium">
                        {product.description || "No description provided."}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-900/25 flex items-center justify-between">
                      <div className="text-xs text-slate-600 dark:text-slate-300 font-bold">
                        Qty: <span className={`font-black ${isLow ? "text-amber-600 dark:text-amber-450" : "text-slate-900 dark:text-white"}`}>{product.stock_quantity}</span> <span className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold">{product.unit || "unit"}</span>
                      </div>
                      
                      <div className="flex items-center gap-1.5">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => { setEditing(product); setIsDialogOpen(true); }}
                          className="rounded-lg h-8 px-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                          title="Edit Product"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => handleDelete(product)}
                          className="rounded-lg h-8 px-2 hover:bg-rose-500/10 text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-450"
                          title="Delete Product"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
