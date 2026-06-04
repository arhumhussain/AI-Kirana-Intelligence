import { useEffect, useState } from "react";
import { useCurrentStaff, useUpdateCurrentStaff } from "../hooks/queries";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export default function SettingsPage() {
  const { data, isLoading } = useCurrentStaff();
  const update = useUpdateCurrentStaff();

  const [form, setForm] = useState<any>({ full_name: "", email: "", password: "" });

  useEffect(() => {
    if (data) {
      setForm({ full_name: data.full_name || "", email: data.email || "", password: "" });
    }
  }, [data]);

  const handleSave = () => {
    const payload: any = { full_name: form.full_name };
    if (form.email && form.email !== data?.email) payload.email = form.email;
    if (form.password) payload.password = form.password;
    update.mutate(payload);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">Settings</h1>
      <div className="bg-card p-6 rounded-md border border-border">
        {isLoading ? (
          <div>Loading...</div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            <div>
              <Label>Full Name</Label>
              <Input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
            </div>
            <div>
              <Label>Email</Label>
              <Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <Label>New Password (leave blank to keep current)</Label>
              <Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>
            <div className="flex justify-end">
              <Button onClick={handleSave} disabled={update.isLoading}>
                {update.isLoading ? "Saving..." : "Save"}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
