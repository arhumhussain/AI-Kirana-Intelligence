import { useSuppliers, useCreateSupplier, useDeleteSupplier } from "../hooks/queries";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Mail, Phone, MapPin, Trash2, RefreshCw, Search } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

export default function Suppliers() {
  const { data: suppliers, isLoading } = useSuppliers();
  const createSupplier = useCreateSupplier();
  const deleteSupplier = useDeleteSupplier();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const suppliersQuery = useSuppliers();
  const suppliersData = suppliersQuery.data;
  const [search, setSearch] = useState("");

  const filtered = (suppliersData || suppliers || []).filter((s) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      (s.name || "").toLowerCase().includes(q) ||
      (s.email || "").toLowerCase().includes(q) ||
      (s.phone || "").toLowerCase().includes(q) ||
      (s.address || "").toLowerCase().includes(q)
    );
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) {
      toast({ title: "Name is required", variant: "destructive" });
      return;
    }
    try {
      await createSupplier.mutateAsync({ name, email: email || undefined, phone: phone || undefined, address: address || undefined });
      toast({ title: "Supplier added" });
      setOpen(false);
      setName(""); setEmail(""); setPhone(""); setAddress("");
    } catch (err: any) {
      toast({ title: err?.message || "Failed to add supplier", variant: "destructive" });
    }
  };

  const handleDelete = async (id: number | string) => {
    if (!confirm('Delete this supplier?')) return;
    try {
      await deleteSupplier.mutateAsync(id as any);
      toast({ title: 'Supplier deleted' });
    } catch (err: any) {
      toast({ title: err?.message || 'Failed to delete supplier', variant: 'destructive' });
    }
  };

  // Prepare list content to avoid complex inline ternaries
  let listContent: React.ReactNode = null;
  if (isLoading) {
    listContent = Array.from({ length: 6 }).map((_, i) => (
      <Card key={i} className="bg-white/60 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800/85 rounded-2xl shadow-sm">
        <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800/40">
          <div className="flex items-center gap-3">
            <Skeleton className="h-11 w-11 rounded-xl" />
            <div className="space-y-1.5 flex-1">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-1/3" />
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-4 space-y-3">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </CardContent>
      </Card>
    ));
  } else if ((filtered || []).length === 0) {
    listContent = (
      <div className="col-span-full p-12 text-center text-slate-500 dark:text-slate-400 bg-white/40 dark:bg-slate-900/20 border border-slate-200 dark:border-slate-800/80 rounded-2xl border-dashed backdrop-blur-md">
        <Users className="mx-auto h-12 w-12 text-slate-400 dark:text-slate-650 mb-4 opacity-50" />
        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">No suppliers found</h3>
        <p className="text-sm mt-1">Try adjusting your search terms or add a new supplier.</p>
      </div>
    );
  } else {
    listContent = (filtered || []).map((supplier) => {
      const initials = (supplier.name || "").split(" ").map((s) => s[0]).slice(0, 2).join("").toUpperCase();
      // Choose a gradient theme based on the supplier's name/ID hash
      const hash = (supplier.name || "").split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
      const gradientThemes = [
        "from-emerald-500/20 to-teal-500/20 text-emerald-600 dark:text-emerald-450 border-emerald-500/10",
        "from-indigo-500/20 to-purple-500/20 text-indigo-600 dark:text-indigo-405 border-indigo-500/10",
        "from-pink-500/20 to-rose-500/20 text-pink-600 dark:text-pink-405 border-pink-500/10",
        "from-amber-500/20 to-orange-500/20 text-amber-600 dark:text-amber-450 border-amber-500/10",
        "from-sky-500/20 to-blue-500/20 text-sky-600 dark:text-sky-400 border-sky-500/10",
      ];
      const themeClass = gradientThemes[hash % gradientThemes.length];

      return (
        <Card key={supplier.id} className="bg-white/60 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800/80 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group rounded-2xl overflow-hidden backdrop-blur-md">
          <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800/40 bg-slate-50/20 dark:bg-slate-950/10">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className={`h-11 w-11 rounded-xl bg-gradient-to-br ${themeClass} border flex items-center justify-center font-bold text-sm shadow-sm`}>
                  {initials || '?'}
                </div>
                <div>
                  <CardTitle className="text-base font-bold text-slate-850 dark:text-white group-hover:text-primary transition-colors line-clamp-1">{supplier.name}</CardTitle>
                  <CardDescription className="text-xs text-slate-500 dark:text-slate-400">ID: {String(supplier.id).substring(0, 8)}</CardDescription>
                </div>
              </div>
              <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all duration-200 transform translate-x-2 group-hover:translate-x-0">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => handleDelete(supplier.id)}
                  className="h-8 w-8 rounded-lg hover:bg-rose-500/10 hover:text-rose-555 text-slate-400 dark:text-slate-500 transition-colors cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-4 space-y-3 text-sm text-slate-650 dark:text-slate-350">
            {supplier.email && (
              <div className="flex items-center gap-2.5">
                <div className="h-7 w-7 rounded-lg bg-slate-100 dark:bg-slate-950/60 flex items-center justify-center text-slate-400 dark:text-slate-500 shrink-0">
                  <Mail className="h-3.5 w-3.5" />
                </div>
                <span className="truncate hover:text-slate-900 dark:hover:text-white transition-colors">{supplier.email}</span>
              </div>
            )}
            {supplier.phone && (
              <div className="flex items-center gap-2.5">
                <div className="h-7 w-7 rounded-lg bg-slate-100 dark:bg-slate-950/60 flex items-center justify-center text-slate-400 dark:text-slate-500 shrink-0">
                  <Phone className="h-3.5 w-3.5" />
                </div>
                <span className="hover:text-slate-900 dark:hover:text-white transition-colors">{supplier.phone}</span>
              </div>
            )}
            {supplier.address && (
              <div className="flex items-start gap-2.5">
                <div className="h-7 w-7 rounded-lg bg-slate-100 dark:bg-slate-950/60 flex items-center justify-center text-slate-400 dark:text-slate-500 shrink-0 mt-0.5">
                  <MapPin className="h-3.5 w-3.5" />
                </div>
                <span className="line-clamp-2 hover:text-slate-900 dark:hover:text-white transition-colors">{supplier.address}</span>
              </div>
            )}
          </CardContent>
        </Card>
      );
    });
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Suppliers</h1>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-primary/10 dark:bg-primary/20 text-primary dark:text-primary-foreground">
            {(suppliersData || suppliers || []).length} Total
          </span>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
          {/* Glassmorphic Search Bar */}
          <div className="flex items-center gap-2 bg-white/60 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/80 rounded-xl px-3 py-1.5 shadow-sm focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/10 transition-all flex-1 sm:flex-initial">
            <Search className="h-4 w-4 text-slate-400 dark:text-slate-500 shrink-0" />
            <input
              className="bg-transparent outline-none text-sm text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 w-full sm:w-64"
              placeholder="Search suppliers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => suppliersQuery.refetch()} 
              title="Refresh"
              className="h-7 w-7 text-slate-450 dark:text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-lg cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
          <Button 
            onClick={() => setOpen(true)}
            className="bg-gradient-to-r from-primary to-indigo-600 hover:opacity-95 text-white border-0 shadow-lg shadow-primary/25 hover:shadow-primary/35 transition-all hover:scale-105 active:scale-95 cursor-pointer h-10 px-4 rounded-xl"
          >
            <Plus className="mr-2 h-4 w-4" /> Add Supplier
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">{listContent}</div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-[420px] p-6 bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800/80 rounded-2xl shadow-2xl backdrop-blur-xl">
          <div className="mb-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Add New Supplier</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Provide the contact information for your new supplier.</p>
          </div>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-slate-700 dark:text-slate-350 font-bold text-xs tracking-wider uppercase">Name</Label>
              <Input 
                value={name} 
                onChange={(e) => setName(e.target.value)}
                placeholder="Acme Supplies Ltd."
                className="bg-slate-50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800/80 text-slate-900 dark:text-slate-150 focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:border-primary rounded-xl h-10"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-slate-700 dark:text-slate-350 font-bold text-xs tracking-wider uppercase">Email</Label>
              <Input 
                type="email"
                value={email} 
                onChange={(e) => setEmail(e.target.value)}
                placeholder="contact@acme.com"
                className="bg-slate-50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800/80 text-slate-900 dark:text-slate-150 focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:border-primary rounded-xl h-10"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-slate-700 dark:text-slate-350 font-bold text-xs tracking-wider uppercase">Phone</Label>
              <Input 
                value={phone} 
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="bg-slate-50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800/80 text-slate-900 dark:text-slate-150 focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:border-primary rounded-xl h-10"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-slate-700 dark:text-slate-350 font-bold text-xs tracking-wider uppercase">Address</Label>
              <Input 
                value={address} 
                onChange={(e) => setAddress(e.target.value)}
                placeholder="123 Warehousing Dist, Mumbai"
                className="bg-slate-50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800/80 text-slate-900 dark:text-slate-150 focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:border-primary rounded-xl h-10"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button 
                variant="ghost" 
                onClick={() => setOpen(false)} 
                type="button"
                className="rounded-xl h-10 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-650 dark:text-slate-400 cursor-pointer"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={createSupplier.isLoading}
                className="bg-gradient-to-r from-primary to-indigo-600 hover:opacity-95 text-white border-0 shadow-lg shadow-primary/20 rounded-xl h-10 px-5 cursor-pointer"
              >
                {createSupplier.isLoading ? 'Saving...' : 'Save Supplier'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
