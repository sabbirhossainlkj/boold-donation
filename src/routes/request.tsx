import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Siren } from "lucide-react";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { BLOOD_GROUPS, useBloodConnect, type BloodGroup, type Urgency } from "@/lib/bloodconnect-store";

export const Route = createFileRoute("/request")({
  head: () => ({ meta: [{ title: "Emergency request · BloodConnect" }] }),
  component: RequestPage,
});

const schema = z.object({
  patientName: z.string().trim().min(2, "Enter patient name").max(80),
  units: z.number().int().min(1).max(20),
  hospital: z.string().trim().min(2).max(120),
  city: z.string().trim().min(2).max(60),
  contact: z.string().trim().min(6).max(20),
  notes: z.string().max(500).optional(),
});

function RequestPage() {
  const { currentUser, addRequest } = useBloodConnect();
  const navigate = useNavigate();
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>("O+");
  const [urgency, setUrgency] = useState<Urgency>("critical");
  const [units, setUnits] = useState(1);
  const [form, setForm] = useState({ patientName: "", hospital: "", city: currentUser?.city ?? "", contact: currentUser?.phone ?? "", notes: "" });
  const [neededHours, setNeededHours] = useState(6);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse({ ...form, units });
    if (!parsed.success) { toast.error(parsed.error.issues[0].message); return; }
    const neededBy = new Date(Date.now() + neededHours * 3600_000).toISOString();
    addRequest({ ...parsed.data, bloodGroup, urgency, neededBy, requesterId: currentUser!.id });
    toast.success("Request broadcast to compatible donors.");
    navigate({ to: "/recipient" });
  };

  return (
    <AppLayout title="Emergency blood request" description="Broadcast to verified donors in your area." requireRole={["recipient", "admin"]}>
      <form onSubmit={submit} className="mx-auto max-w-3xl">
        <div className="rounded-2xl border border-primary/30 bg-primary/5 p-4 text-sm text-primary sm:p-5">
          <div className="flex items-center gap-2 font-semibold"><Siren className="size-4" />Broadcast alert</div>
          <p className="mt-1 text-primary/90">This will notify all compatible, available donors in your area immediately. Only submit real, verified requests.</p>
        </div>

        <div className="mt-6 grid gap-6 rounded-2xl border bg-card p-5 shadow-soft sm:p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5"><Label htmlFor="pn">Patient name</Label>
              <Input id="pn" value={form.patientName} onChange={(e) => setForm({ ...form, patientName: e.target.value })} required maxLength={80} placeholder="Full name" /></div>
            <div className="space-y-1.5"><Label>Blood group required</Label>
              <Select value={bloodGroup} onValueChange={(v) => setBloodGroup(v as BloodGroup)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{BLOOD_GROUPS.map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}</SelectContent>
              </Select></div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5"><Label htmlFor="units">Units needed</Label>
              <Input id="units" type="number" min={1} max={20} value={units} onChange={(e) => setUnits(Number(e.target.value))} /></div>
            <div className="space-y-1.5 sm:col-span-2"><Label htmlFor="hosp">Hospital</Label>
              <Input id="hosp" value={form.hospital} onChange={(e) => setForm({ ...form, hospital: e.target.value })} required maxLength={120} placeholder="e.g. Lilavati Hospital" /></div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5"><Label htmlFor="city">City</Label>
              <Input id="city" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} required maxLength={60} /></div>
            <div className="space-y-1.5"><Label htmlFor="contact">Contact number</Label>
              <Input id="contact" value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} required maxLength={20} /></div>
          </div>

          <div className="space-y-2"><Label>Urgency</Label>
            <RadioGroup value={urgency} onValueChange={(v) => setUrgency(v as Urgency)} className="grid gap-2 sm:grid-cols-3">
              {([
                { v: "critical", t: "Critical", d: "Within hours" },
                { v: "urgent", t: "Urgent", d: "Within 24h" },
                { v: "standard", t: "Standard", d: "Within a few days" },
              ] as const).map((o) => (
                <label key={o.v} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${urgency === o.v ? "border-primary bg-primary/5" : "hover:border-primary/40"}`}>
                  <RadioGroupItem value={o.v} id={`u-${o.v}`} className="mt-0.5" />
                  <div><div className="text-sm font-medium">{o.t}</div><div className="text-xs text-muted-foreground">{o.d}</div></div>
                </label>
              ))}
            </RadioGroup>
          </div>

          <div className="space-y-1.5"><Label htmlFor="needed">Needed within (hours)</Label>
            <Input id="needed" type="number" min={1} max={168} value={neededHours} onChange={(e) => setNeededHours(Number(e.target.value))} /></div>

          <div className="space-y-1.5"><Label htmlFor="notes">Notes for donors <span className="text-muted-foreground">(optional)</span></Label>
            <Textarea id="notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} maxLength={500} placeholder="Additional context — condition, ward, timings…" rows={3} /></div>

          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => navigate({ to: "/recipient" })}>Cancel</Button>
            <Button type="submit" className="shadow-glow"><Siren className="mr-1.5 size-4" />Broadcast request</Button>
          </div>
        </div>
      </form>
    </AppLayout>
  );
}
