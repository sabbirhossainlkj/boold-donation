import { createFileRoute } from "@tanstack/react-router";
import { AppLayout, BloodBadge } from "@/components/AppLayout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, MapPin, Phone, Search as SearchIcon, ShieldCheck } from "lucide-react";
import { BLOOD_GROUPS, useBloodConnect, type BloodGroup } from "@/lib/bloodconnect-store";
import { useMemo, useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/search")({
  head: () => ({ meta: [{ title: "Find donors · BloodConnect" }] }),
  component: SearchPage,
});

function SearchPage() {
  const { users, currentUser } = useBloodConnect();
  const [q, setQ] = useState("");
  const [group, setGroup] = useState<BloodGroup | "any">("any");
  const [city, setCity] = useState("any");
  const [onlyAvailable, setOnlyAvailable] = useState(true);

  const cities = useMemo(() => Array.from(new Set(users.filter((u) => u.role === "donor").map((u) => u.city))).sort(), [users]);
  const donors = useMemo(() => {
    return users.filter((u) => u.role === "donor")
      .filter((u) => (onlyAvailable ? u.available : true))
      .filter((u) => (group === "any" ? true : u.bloodGroup === group))
      .filter((u) => (city === "any" ? true : u.city === city))
      .filter((u) => q.trim() ? (u.name + u.city + u.bloodGroup).toLowerCase().includes(q.toLowerCase()) : true);
  }, [users, group, city, q, onlyAvailable]);

  return (
    <AppLayout title="Find donors" description="Filter by blood group, city, and availability.">
      <div className="rounded-2xl border bg-card p-4 shadow-soft sm:p-5">
        <div className="grid gap-3 md:grid-cols-[1fr_auto_auto_auto]">
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or city" className="pl-9" />
          </div>
          <Select value={group} onValueChange={(v) => setGroup(v as BloodGroup | "any")}>
            <SelectTrigger className="min-w-32"><SelectValue placeholder="Blood group" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="any">Any group</SelectItem>
              {BLOOD_GROUPS.map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={city} onValueChange={setCity}>
            <SelectTrigger className="min-w-36"><SelectValue placeholder="City" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="any">Any city</SelectItem>
              {cities.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
          <Button variant={onlyAvailable ? "default" : "outline"} onClick={() => setOnlyAvailable((v) => !v)}>
            {onlyAvailable ? "Available only" : "All donors"}
          </Button>
        </div>
        <div className="mt-3 text-xs text-muted-foreground">{donors.length} donor{donors.length !== 1 ? "s" : ""} match</div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {donors.map((d) => (
          <div key={d.id} className="rounded-2xl border bg-card p-5 shadow-soft transition hover:shadow-card">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <div className="font-semibold">{d.name}</div>
                  {d.verified && <ShieldCheck className="size-4 text-success" aria-label="Verified" />}
                </div>
                <div className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPin className="size-3" />{d.city}
                </div>
              </div>
              {d.bloodGroup && <BloodBadge group={d.bloodGroup} />}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {d.available ? (
                <Badge variant="outline" className="border-success/30 bg-success/15 text-success"><CheckCircle2 className="mr-1 size-3" />Available</Badge>
              ) : (
                <Badge variant="outline" className="text-muted-foreground">Unavailable</Badge>
              )}
              {d.lastDonation && (
                <span className="text-xs text-muted-foreground">Last donated {new Date(d.lastDonation).toLocaleDateString()}</span>
              )}
            </div>
            <div className="mt-4 flex gap-2">
              <Button size="sm" className="flex-1" disabled={!d.available || currentUser?.role === "donor"} onClick={() => toast.success(`Request sent to ${d.name}`)}>
                Request donation
              </Button>
              <Button size="icon" variant="outline" onClick={() => toast(`Call ${d.phone}`)} aria-label="Call">
                <Phone className="size-4" />
              </Button>
            </div>
          </div>
        ))}
        {donors.length === 0 && (
          <div className="col-span-full rounded-2xl border border-dashed p-10 text-center text-sm text-muted-foreground">
            No donors match these filters. Try widening your search.
          </div>
        )}
      </div>
    </AppLayout>
  );
}
