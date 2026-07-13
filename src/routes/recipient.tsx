import { createFileRoute, Link } from "@tanstack/react-router";
import { AppLayout, BloodBadge, StatCard } from "@/components/AppLayout";
import { Activity, CheckCircle2, Clock, MapPin, Siren, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { STATUS_META, URGENCY_META, useBloodConnect } from "@/lib/bloodconnect-store";
import { formatDistanceToNow, format } from "date-fns";

export const Route = createFileRoute("/recipient")({
  head: () => ({ meta: [{ title: "Recipient dashboard · BloodConnect" }] }),
  component: RecipientDashboard,
});

function RecipientDashboard() {
  const { currentUser, requests, users, updateRequest } = useBloodConnect();
  if (!currentUser || currentUser.role !== "recipient") {
    return <AppLayout title="Recipient" requireRole="recipient">{null}</AppLayout>;
  }
  const mine = requests.filter((r) => r.requesterId === currentUser.id);
  const open = mine.filter((r) => r.status === "open").length;
  const matched = mine.filter((r) => r.status === "matched").length;
  const fulfilled = mine.filter((r) => r.status === "fulfilled").length;
  const availableDonors = users.filter((u) => u.role === "donor" && u.available && u.verified).length;

  return (
    <AppLayout
      title={`Hello, ${currentUser.name.split(" ")[0]}`}
      description="Track your requests and reach compatible donors near you."
      requireRole="recipient"
      actions={<Button asChild><Link to="/request"><Siren className="mr-1.5 size-4" />Emergency request</Link></Button>}
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Open requests" value={open} icon={Clock} tone="primary" hint="Awaiting match" />
        <StatCard label="Matched" value={matched} icon={Activity} tone="info" hint="Donor confirmed" />
        <StatCard label="Fulfilled" value={fulfilled} icon={CheckCircle2} tone="success" hint="Successfully delivered" />
        <StatCard label="Available donors" value={availableDonors} icon={Siren} tone="warning" hint="On standby now" />
      </div>

      <div className="mt-6 rounded-2xl border bg-card p-5 shadow-soft">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="font-display text-lg font-semibold">My requests</div>
            <div className="text-xs text-muted-foreground">Every request you've posted, most recent first</div>
          </div>
          <Button asChild size="sm" variant="outline"><Link to="/search">Find donors</Link></Button>
        </div>
        <div className="space-y-3">
          {mine.length === 0 && (
            <div className="rounded-xl border border-dashed p-10 text-center">
              <Siren className="mx-auto size-6 text-primary" />
              <div className="mt-2 font-medium">No requests yet</div>
              <p className="mt-1 text-sm text-muted-foreground">Post your first emergency request to notify compatible donors.</p>
              <Button asChild className="mt-4"><Link to="/request">Create request</Link></Button>
            </div>
          )}
          {mine.map((r) => {
            const u = URGENCY_META[r.urgency];
            const s = STATUS_META[r.status];
            return (
              <div key={r.id} className="rounded-xl border bg-background p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <BloodBadge group={r.bloodGroup} />
                      <span className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium ${u.className}`}>
                        <span className={`size-1.5 rounded-full ${u.dot}`} />{u.label}
                      </span>
                      <span className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${s.className}`}>{s.label}</span>
                      <span className="text-xs text-muted-foreground">{r.units} unit{r.units > 1 ? "s" : ""}</span>
                    </div>
                    <div className="mt-1.5 truncate font-medium">{r.patientName} · {r.hospital}</div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1"><MapPin className="size-3" />{r.city}</span>
                      <span>Needed by {format(new Date(r.neededBy), "MMM d, p")}</span>
                      <span>Posted {formatDistanceToNow(new Date(r.createdAt), { addSuffix: true })}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {r.status === "matched" && (
                      <Button size="sm" onClick={() => { updateRequest(r.id, { status: "fulfilled" }); toast.success("Marked as fulfilled. Thank you."); }}>
                        <CheckCircle2 className="mr-1.5 size-4" />Mark fulfilled
                      </Button>
                    )}
                    {(r.status === "open" || r.status === "matched") && (
                      <Button size="sm" variant="outline" onClick={() => { updateRequest(r.id, { status: "cancelled" }); toast("Request cancelled."); }}>
                        <XCircle className="mr-1.5 size-4" />Cancel
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AppLayout>
  );
}
