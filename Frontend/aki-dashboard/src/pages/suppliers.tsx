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
      <Card key={i}>
        <CardHeader><Skeleton className="h-6 w-[150px]" /></CardHeader>
        <CardContent className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </CardContent>
      </Card>
    ));
  } else if ((filtered || []).length === 0) {
    listContent = (
      <div className="col-span-full p-8 text-center text-muted-foreground bg-card border border-border rounded-lg border-dashed">
        No suppliers found.
      </div>
    );
  } else {
    listContent = (filtered || []).map((supplier) => {
      const initials = (supplier.name || "").split(" ").map((s) => s[0]).slice(0, 2).join("").toUpperCase();
      return (
        <Card key={supplier.id} className="hover:shadow-md transition-shadow group">
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-semibold">{initials || '?'}</div>
                <div>
                  <CardTitle className="group-hover:text-primary transition-colors">{supplier.name}</CardTitle>
                  <CardDescription>ID: {String(supplier.id).substring(0, 8)}</CardDescription>
                </div>
              </div>
              <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button variant="ghost" size="sm" onClick={() => handleDelete(supplier.id)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            {supplier.email && (
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0" />
                <span className="truncate">{supplier.email}</span>
              </div>
            )}
            {supplier.phone && (
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0" />
                <span>{supplier.phone}</span>
              </div>
            )}
            {supplier.address && (
              <div className="flex items-start gap-2">
                <MapPin className="h-4 w-4 shrink-0 mt-0.5" />
                <span className="line-clamp-2">{supplier.address}</span>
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
        <div className="flex items-center gap-3 w-full md:w-1/2">
          <h1 className="text-3xl font-bold text-foreground tracking-tight">Suppliers</h1>
        </div>
        <div className="flex items-center gap-2 w-full md:w-1/2 justify-end">
          <div className="flex items-center gap-2 bg-muted/10 border border-border rounded-md px-2 py-1">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input
              className="bg-transparent outline-none text-sm w-56"
              placeholder="Search suppliers by name, email, phone or address"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Button variant="ghost" size="sm" onClick={() => suppliersQuery.refetch()} title="Refresh">
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
          <Button onClick={() => setOpen(true)}><Plus className="mr-2 h-4 w-4" /> Add Supplier</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">{listContent}</div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="w-[420px]">
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <Label>Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </div>

            <div>
              <Label>Email</Label>
              <Input value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>

            <div>
              <Label>Phone</Label>
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>

            <div>
              <Label>Address</Label>
              <Input value={address} onChange={(e) => setAddress(e.target.value)} />
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setOpen(false)} type="button">Cancel</Button>
              <Button type="submit" disabled={createSupplier.isLoading}>{createSupplier.isLoading ? 'Saving...' : 'Save'}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
