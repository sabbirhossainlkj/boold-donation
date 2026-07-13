import { createFileRoute } from "@tanstack/react-router";
import { AppLayout, BloodBadge, StatCard } from "@/components/AppLayout";
import { Award, CalendarClock, Droplet, HeartPulse } from "lucide-react";
import { useBloodConnect } from "@/lib/bloodconnect-store";
import { format, formatDistanceToNow } from "date-fns";
import { useMemo } from "react";

export const Route = createFileRoute("/history")({
  head: () => ({ meta: [{ title: "Donation history · BloodConnect" }] }),
  component: HistoryPage,
});

function HistoryPage() {
  const { currentUser, donations } = useBloodConnect();
  const mine = useMemo(() =>
    donations.filter((d) => currentUser && d.donorId === currentUser.id)
      .sort((a, b) => +new Date(b.date) - +new Date(a.date)),
    [donations, currentUser]);

  const totalUnits = mine.reduce((s, d) => s + d.units, 0);
  const livesHelped = mine.length * 3; // rough humanitarian metric
  const last = mine[0];

  return (
    <AppLayout title="Donation history" description="Every donation you've made, and its impact." requireRole="donor">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Donations" value={mine.length} icon={HeartPulse} tone="primary" />
        <StatCard label="Units contributed" value={totalUnits} icon={Droplet} tone="info" />
        <StatCard label="Est. lives helped" value={livesHelped} icon={Award} tone="success" hint="~3 per donation" />
        <StatCard label="Last donation" value={last ? formatDistanceToNow(new Date(last.date), { addSuffix: false }) : "—"} icon={CalendarClock} tone="warning" hint={last ? "ago" : "No donations yet"} />
      </div>

      <div className="mt-6 rounded-2xl border bg-card p-5 shadow-soft">
        <div className="mb-4 font-display text-lg font-semibold">Timeline</div>
        {mine.length === 0 ? (
          <div className="rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">
            No donations logged yet. Accept a matching request to add your first entry.
          </div>
        ) : (
          <ol className="relative space-y-4 border-l-2 border-primary/20 pl-6">
            {mine.map((d) => (
              <li key={d.id} className="relative">
                <span className="absolute -left-[29px] top-1 grid size-5 place-items-center rounded-full border-2 border-background bg-primary text-primary-foreground">
                  <Droplet className="size-3" fill="currentColor" />
                </span>
                <div className="rounded-xl border bg-background p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-medium">{d.recipientName}</div>
                      <div className="text-xs text-muted-foreground">{d.hospital} · {d.city}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <BloodBadge group={currentUser?.bloodGroup ?? "O+"} />
                      <span className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium">{d.units} unit{d.units > 1 ? "s" : ""}</span>
                    </div>
                  </div>
                  <div className="mt-2 text-xs text-muted-foreground">{format(new Date(d.date), "EEEE, MMM d, yyyy")}</div>
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </AppLayout>
  );
}
