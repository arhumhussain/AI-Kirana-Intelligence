import { useState, useEffect } from "react";
import { useProducts, useDeleteProduct, useUpdateProduct, useCreateProduct } from "../hooks/queries";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
// table view removed; using card grid instead
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Plus, Filter, AlertCircle } from "lucide-react";
import { Switch } from "@/components/ui/switch";

export default function Inventory() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [lowStock, setLowStock] = useState(false);
  
  const { data: products, isLoading } = useProducts(debouncedSearch, "", lowStock);
  const deleteProduct = useDeleteProduct();
  const updateProduct = useUpdateProduct();
  const createProduct = useCreateProduct();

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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev: any) => ({ ...prev, image_url: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-bold text-foreground tracking-tight">Inventory</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="shrink-0">
              <Plus className="mr-2 h-4 w-4" /> Add Product
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Product</DialogTitle>
              <DialogDescription>Fill product details and save.</DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-1 gap-2">
              <Label>Name</Label>
              <Input value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} />
              <Label>Description</Label>
              <Textarea value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} />
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label>Price</Label>
                  <Input type="number" value={String(form.price)} onChange={(e) => setForm({...form, price: parseFloat(e.target.value) || 0})} />
                </div>
                <div>
                  <Label>Stock</Label>
                  <Input type="number" value={String(form.stock_quantity)} onChange={(e) => setForm({...form, stock_quantity: parseInt(e.target.value, 10) || 0})} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label>Category</Label>
                  <Input value={form.category} onChange={(e) => setForm({...form, category: e.target.value})} />
                </div>
                <div>
                  <Label>Unit</Label>
                  <Input value={form.unit} onChange={(e) => setForm({...form, unit: e.target.value})} />
                </div>
              </div>
              <Label>Image URL or Upload</Label>
              <Input value={form.image_url} onChange={(e) => setForm({...form, image_url: e.target.value})} />
              <input type="file" accept="image/*" onChange={handleFileChange} className="mt-2" />
              {form.image_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={form.image_url} alt="preview" className="mt-2 h-32 w-full object-cover rounded" />
              )}
              <div className="flex items-center gap-2">
                <Checkbox checked={form.is_active} onCheckedChange={(v) => setForm({...form, is_active: Boolean(v)})} />
                <Label>Active</Label>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={() => { setIsDialogOpen(false); }}>Cancel</Button>
              <Button
                onClick={() => {
                  if (editing) {
                    updateProduct.mutate({ id: Number(editing.id), data: form }, { onSuccess: () => { setIsDialogOpen(false); setEditing(null); } });
                  } else {
                    createProduct.mutate(form, { onSuccess: () => setIsDialogOpen(false) });
                  }
                }}
              >
                Save
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-end sm:items-center bg-card p-4 rounded-lg border border-border shadow-sm">
        <div className="relative flex-1 w-full max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search products..." 
            className="pl-9 bg-background"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              // Simple debounce here or use a hook in real app
              setTimeout(() => setDebouncedSearch(e.target.value), 300);
            }}
          />
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center space-x-2">
            <Switch id="low-stock" checked={lowStock} onCheckedChange={setLowStock} />
            <Label htmlFor="low-stock" className="flex items-center gap-2 cursor-pointer text-sm font-medium">
              <AlertCircle className="h-4 w-4 text-destructive" /> Low Stock
            </Label>
          </div>
          <Button variant="outline" size="sm">
            <Filter className="mr-2 h-4 w-4" /> Filter
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {isLoading ? (
          Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="bg-card border border-border rounded-lg p-4">
              <Skeleton className="h-40 w-full mb-4" />
              <Skeleton className="h-4 w-3/4 mb-2" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          ))
        ) : products?.length === 0 ? (
          <div className="col-span-full p-8 text-center text-muted-foreground bg-card border border-border rounded-lg border-dashed">
            No products found.
          </div>
        ) : (
          products?.map((product) => (
            <div key={product.id} className="bg-card border border-border rounded-lg overflow-hidden shadow-sm">
              <div className="h-40 bg-muted/10 flex items-center justify-center">
                {product.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={product.image_url} alt={product.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="text-muted-foreground">No image</div>
                )}
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-medium text-lg">{product.name}</div>
                    <div className="text-sm text-muted-foreground">{product.category}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold">₹{product.price}</div>
                    <div className={`text-xs mt-1 inline-flex items-center px-2 py-0.5 rounded-full ${product.stock_quantity < 10 ? 'bg-destructive/10 text-destructive' : 'bg-primary/10 text-primary-foreground'}`}>{product.stock_quantity} {product.unit}</div>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-end gap-2">
                  <Button variant="ghost" size="sm" onClick={() => { setEditing(product); setIsDialogOpen(true); }}>Edit</Button>
                  <Button variant="outline" size="sm" onClick={() => { if (!confirm(`Delete product ${product.name}?`)) return; deleteProduct.mutate(Number(product.id)); }}>Delete</Button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
