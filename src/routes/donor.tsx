import { createFileRoute, Link } from "@tanstack/react-router";
import { AppLayout, BloodBadge, StatCard } from "@/components/AppLayout";
import { Award, CalendarClock, Droplet, HeartPulse, MapPin, Siren } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { canDonateTo, URGENCY_META, useBloodConnect } from "@/lib/bloodconnect-store";
import { formatDistanceToNow, format } from "date-fns";

export const Route = createFileRoute("/donor")({
  head: () => ({ meta: [{ title: "Donor dashboard · BloodConnect" }] }),
  component: DonorDashboard,
});

function DonorDashboard() {
  const { currentUser, requests, donations, updateUser, updateRequest, addDonation } = useBloodConnect();
  if (!currentUser || currentUser.role !== "donor") {
    return <AppLayout title="Donor" requireRole="donor">{null}</AppLayout>;
  }

  const myGroup = currentUser.bloodGroup!;
  const matches = requests
    .filter((r) => r.status === "open" && canDonateTo(myGroup, r.bloodGroup))
    .sort((a, b) => (a.city === currentUser.city ? -1 : 0) - (b.city === currentUser.city ? -1 : 0));
  const myDonations = donations.filter((d) => d.donorId === currentUser.id);
  const daysSince = currentUser.lastDonation
    ? Math.floor((Date.now() - new Date(currentUser.lastDonation).getTime()) / 86400000)
    : null;
  const eligibleIn = daysSince === null ? 0 : Math.max(0, 90 - daysSince);

  return (
    <AppLayout
      title={`Welcome back, ${currentUser.name.split(" ")[0]}`}
      description="Your donor command center. Availability, matching requests, and donation history."
      requireRole="donor"
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Blood group" value={myGroup} icon={Droplet} tone="primary" hint="Your registered type" />
        <StatCard label="Donations" value={myDonations.length} icon={HeartPulse} tone="success" hint="Lifetime total" />
        <StatCard label="Eligible in" value={eligibleIn === 0 ? "Now" : `${eligibleIn}d`} icon={CalendarClock} tone={eligibleIn === 0 ? "success" : "warning"} hint={eligibleIn === 0 ? "Ready to donate" : "Post-donation window"} />
        <StatCard label="Availability" value={currentUser.available ? "On" : "Off"} icon={Award} tone={currentUser.available ? "success" : "default"} hint="Toggle any time" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border bg-card p-5 shadow-soft lg:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="font-display text-lg font-semibold">Matching requests</div>
              <div className="text-xs text-muted-foreground">Compatible with {myGroup}, nearest to {currentUser.city}</div>
            </div>
            <Button asChild variant="outline" size="sm"><Link to="/search">See all</Link></Button>
          </div>
          <div className="space-y-3">
            {matches.length === 0 && (
              <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
                No matching requests right now. You'll be notified as soon as one appears.
              </div>
            )}
            {matches.slice(0, 5).map((r) => {
              const u = URGENCY_META[r.urgency];
              return (
                <div key={r.id} className="rounded-xl border bg-background p-4 transition hover:border-primary/40">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <BloodBadge group={r.bloodGroup} />
                        <span className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium ${u.className}`}>
                          <span className={`size-1.5 rounded-full ${u.dot}`} />{u.label}
                        </span>
                        <span className="text-xs text-muted-foreground">{r.units} unit{r.units > 1 ? "s" : ""}</span>
                      </div>
                      <div className="mt-1.5 truncate font-medium">{r.patientName} · {r.hospital}</div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1"><MapPin className="size-3" />{r.city}</span>
                        <span>Needed by {format(new Date(r.neededBy), "MMM d, p")}</span>
                        <span>Posted {formatDistanceToNow(new Date(r.createdAt), { addSuffix: true })}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => toast("Declined. We'll match another donor.")}>Decline</Button>
                      <Button size="sm" onClick={() => {
                        updateRequest(r.id, { status: "matched" });
                        addDonation({ donorId: currentUser.id, requestId: r.id, recipientName: r.patientName, hospital: r.hospital, city: r.city, date: new Date().toISOString(), units: r.units });
                        updateUser(currentUser.id, { lastDonation: new Date().toISOString() });
                        toast.success("You've been matched. Contact details unlocked.");
                      }}>
                        <HeartPulse className="mr-1.5 size-4" />Accept
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border bg-card p-5 shadow-soft">
            <div className="font-display text-lg font-semibold">Availability</div>
            <p className="mt-1 text-sm text-muted-foreground">Turn off if you're traveling or unwell.</p>
            <div className="mt-4 flex items-center justify-between rounded-xl border bg-background p-3">
              <Label htmlFor="avail" className="text-sm">Accept new matches</Label>
              <Switch id="avail" checked={!!currentUser.available} onCheckedChange={(v) => {
                updateUser(currentUser.id, { available: v });
                toast(v ? "You're on standby." : "Availability paused.");
              }} />
            </div>
          </div>

          <div className="rounded-2xl border bg-card p-5 shadow-soft">
            <div className="flex items-center justify-between">
              <div className="font-display text-lg font-semibold">Recent donations</div>
              <Button asChild size="sm" variant="ghost"><Link to="/history">History</Link></Button>
            </div>
            <div className="mt-3 space-y-2">
              {myDonations.slice(0, 3).map((d) => (
                <div key={d.id} className="rounded-lg border bg-background p-3">
                  <div className="text-sm font-medium">{d.recipientName}</div>
                  <div className="text-xs text-muted-foreground">{d.hospital} · {format(new Date(d.date), "MMM d, yyyy")}</div>
                </div>
              ))}
              {myDonations.length === 0 && <div className="text-sm text-muted-foreground">No donations logged yet.</div>}
            </div>
          </div>

          <div className="rounded-2xl border border-primary/30 bg-primary/5 p-5">
            <div className="flex items-center gap-2 text-primary">
              <Siren className="size-4" />
              <div className="text-sm font-semibold">Emergency dispatch</div>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">Get instant push alerts for critical requests within 10 km.</p>
            <Button className="mt-3 w-full" variant="outline">Enable alerts</Button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
