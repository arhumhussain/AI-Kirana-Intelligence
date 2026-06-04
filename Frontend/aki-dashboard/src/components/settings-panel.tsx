import { useState, useEffect } from "react";
import { useCurrentStaff, useUpdateCurrentStaff, useUsers, useUpdateUser } from "../hooks/queries";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

export default function SettingsPanel({ onClose, initialTab, activeOnly }: { onClose?: () => void; initialTab?: "profile" | "users"; activeOnly?: boolean }) {
  const { data, isLoading } = useCurrentStaff();
  const updateMe = useUpdateCurrentStaff();
  const { data: users } = useUsers();
  const updateUser = useUpdateUser();

  const [tab, setTab] = useState<"profile" | "users">(initialTab || "profile");
  const [form, setForm] = useState<any>({ full_name: "", email: "", password: "" });

  useEffect(() => {
    if (data) setForm({ full_name: data.full_name || "", email: data.email || "", password: "" });
  }, [data]);

  useEffect(() => {
    if (initialTab) setTab(initialTab);
  }, [initialTab]);

  const handleSaveProfile = () => {
    const payload: any = { full_name: form.full_name };
    if (form.email && form.email !== data?.email) payload.email = form.email;
    if (form.password) payload.password = form.password;
    updateMe.mutate(payload, { onSuccess: () => onClose?.() });
  };

  return (
    <div className={`p-4 ${tab === "users" ? "w-full" : "w-[420px]"}`}>
      {!activeOnly && (
        <div className="flex items-center gap-4 mb-4">
          <button className={`px-3 py-1 rounded ${tab==="profile"? 'bg-muted/50': ''}`} onClick={() => setTab("profile")}>Profile</button>
          {data?.role === "admin" && (
            <button className={`px-3 py-1 rounded ${tab==="users"? 'bg-muted/50': ''}`} onClick={() => setTab("users")}>Manage Users</button>
          )}
        </div>
      )}

      {tab === "profile" ? (
        <div className="space-y-3">
          <div>
            <Label>Full name</Label>
            <Input value={form.full_name} onChange={(e:any) => setForm({...form, full_name: e.target.value})} />
          </div>
          <div>
            <Label>Email</Label>
            <Input value={form.email} onChange={(e:any) => setForm({...form, email: e.target.value})} />
          </div>
          <div>
            <Label>New password</Label>
            <Input type="password" value={form.password} onChange={(e:any) => setForm({...form, password: e.target.value})} />
          </div>
          <div className="flex justify-end">
            <Button onClick={handleSaveProfile} disabled={updateMe.isLoading}>{updateMe.isLoading? 'Saving...':'Save'}</Button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {users?.map((u:any) => (
            <UserRow key={u.id} user={u} onSave={(data)=> updateUser.mutate({ id: u.id, data })} />
          ))}
        </div>
      )}
    </div>
  )
}

function UserRow({ user, onSave }: { user: any; onSave: (data:any)=>void }){
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<any>({ full_name: user.full_name, email: user.email, role: user.role, is_active: user.is_active });

  useEffect(()=>{
    setForm({ full_name: user.full_name, email: user.email, role: user.role, is_active: user.is_active });
  }, [user]);

  return (
    <div className="p-2 border rounded flex items-center gap-3">
      <div className="flex-1">
        <div className="font-medium">{user.full_name}</div>
        <div className="text-sm text-muted-foreground">{user.email}</div>
      </div>
      {editing ? (
        <div className="flex items-center gap-3 flex-wrap">
          <Input className="w-56" value={form.full_name} onChange={(e:any)=>setForm({...form, full_name: e.target.value})} />
          <Input className="w-64" value={form.email} onChange={(e:any)=>setForm({...form, email: e.target.value})} />
          <Input className="w-40" value={form.role} onChange={(e:any)=>setForm({...form, role: e.target.value})} />
          <div className="flex items-center gap-1"><Checkbox checked={form.is_active} onCheckedChange={(v:any)=>setForm({...form, is_active: Boolean(v)})} /><span className="text-sm">Active</span></div>
          <Button size="sm" onClick={()=>{ onSave(form); setEditing(false);}}>Save</Button>
          <Button variant="ghost" size="sm" onClick={()=>{ setEditing(false); setForm({ full_name: user.full_name, email: user.email, role: user.role, is_active: user.is_active });}}>Cancel</Button>
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <div className="text-sm px-2 py-1 rounded bg-muted/10">{user.role}</div>
          <Button size="sm" variant="ghost" onClick={()=>setEditing(true)}>Edit</Button>
        </div>
      )}
    </div>
  )
}
