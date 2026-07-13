import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AppLayout, BloodBadge } from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LogOut, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { BLOOD_GROUPS, useBloodConnect, type BloodGroup } from "@/lib/bloodconnect-store";

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [{ title: "Profile settings · BloodConnect" }] }),
  component: SettingsPage,
});

const schema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().min(6).max(20),
  city: z.string().trim().min(2).max(60),
});

function SettingsPage() {
  const { currentUser, updateUser, logout } = useBloodConnect();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: currentUser?.name ?? "",
    email: currentUser?.email ?? "",
    phone: currentUser?.phone ?? "",
    city: currentUser?.city ?? "",
  });
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>(currentUser?.bloodGroup ?? "O+");

  if (!currentUser) return <AppLayout title="Profile">{null}</AppLayout>;

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) { toast.error(parsed.error.issues[0].message); return; }
    updateUser(currentUser.id, { ...parsed.data, ...(currentUser.role === "donor" ? { bloodGroup } : {}) });
    toast.success("Profile updated");
  };

  return (
    <AppLayout title="Profile settings" description="Keep your details current so donors and recipients can reach you.">
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <form onSubmit={save} className="rounded-2xl border bg-card p-5 shadow-soft sm:p-6">
            <div className="flex items-center gap-4">
              <Avatar className="size-16">
                <AvatarFallback className="bg-primary/10 text-lg font-semibold text-primary">
                  {currentUser.name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <div className="font-display text-lg font-semibold">{currentUser.name}</div>
                  {currentUser.verified && <ShieldCheck className="size-4 text-success" />}
                </div>
                <div className="text-sm capitalize text-muted-foreground">{currentUser.role} account</div>
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5"><Label htmlFor="name">Full name</Label>
                <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required maxLength={80} /></div>
              <div className="space-y-1.5"><Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required maxLength={160} /></div>
              <div className="space-y-1.5"><Label htmlFor="phone">Phone</Label>
                <Input id="phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required maxLength={20} /></div>
              <div className="space-y-1.5"><Label htmlFor="city">City</Label>
                <Input id="city" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} required maxLength={60} /></div>
              {currentUser.role === "donor" && (
                <div className="space-y-1.5"><Label>Blood group</Label>
                  <Select value={bloodGroup} onValueChange={(v) => setBloodGroup(v as BloodGroup)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{BLOOD_GROUPS.map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}</SelectContent>
                  </Select></div>
              )}
            </div>

            <div className="mt-6 flex justify-end">
              <Button type="submit">Save changes</Button>
            </div>
          </form>
        </div>

        <div className="space-y-6">
          {currentUser.role === "donor" && (
            <div className="rounded-2xl border bg-card p-5 shadow-soft">
              <div className="font-display text-lg font-semibold">Donor status</div>
              <div className="mt-3 space-y-3">
                <div className="flex items-center justify-between rounded-lg border p-3">
                  <span className="text-sm">Blood group</span>
                  <BloodBadge group={currentUser.bloodGroup ?? "O+"} />
                </div>
                <div className="flex items-center justify-between rounded-lg border p-3">
                  <span className="text-sm">Available for matches</span>
                  <Switch checked={!!currentUser.available} onCheckedChange={(v) => { updateUser(currentUser.id, { available: v }); toast(v ? "Availability on" : "Availability off"); }} />
                </div>
                <div className="flex items-center justify-between rounded-lg border p-3">
                  <span className="text-sm">Verified</span>
                  <span className={currentUser.verified ? "text-sm font-medium text-success" : "text-sm text-muted-foreground"}>
                    {currentUser.verified ? "Yes" : "Pending"}
                  </span>
                </div>
              </div>
            </div>
          )}

          <div className="rounded-2xl border bg-card p-5 shadow-soft">
            <div className="font-display text-lg font-semibold">Notifications</div>
            <div className="mt-3 space-y-3">
              {[
                { k: "Emergency alerts", d: "Push notifications for critical requests." },
                { k: "Match updates", d: "When a request is accepted or fulfilled." },
                { k: "Weekly summary", d: "A recap of activity in your area." },
              ].map((o, i) => (
                <div key={o.k} className="flex items-start justify-between gap-3 rounded-lg border p-3">
                  <div><div className="text-sm font-medium">{o.k}</div><div className="text-xs text-muted-foreground">{o.d}</div></div>
                  <Switch defaultChecked={i < 2} />
                </div>
              ))}
            </div>
          </div>

          <Button variant="outline" className="w-full" onClick={() => { logout(); navigate({ to: "/" }); }}>
            <LogOut className="mr-1.5 size-4" />Sign out
          </Button>
        </div>
      </div>
    </AppLayout>
  );
}
