import { createFileRoute } from "@tanstack/react-router";
import { AppLayout, BloodBadge, StatCard } from "@/components/AppLayout";
import { Activity, CheckCircle2, Droplet, ShieldCheck, Users, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { STATUS_META, URGENCY_META, useBloodConnect, BLOOD_GROUPS } from "@/lib/bloodconnect-store";
import { useMemo } from "react";
import { format } from "date-fns";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin dashboard · BloodConnect" }] }),
  component: AdminDashboard,
});

function AdminDashboard() {
  const { users, requests, donations, updateUser, updateRequest } = useBloodConnect();
  const donors = users.filter((u) => u.role === "donor");
  const pending = donors.filter((u) => !u.verified);
  const totalRequests = requests.length;
  const openRequests = requests.filter((r) => r.status === "open").length;

  const byGroup = useMemo(() => {
    const map: Record<string, number> = {};
    BLOOD_GROUPS.forEach((g) => (map[g] = 0));
    donors.forEach((d) => { if (d.bloodGroup) map[d.bloodGroup]++; });
    return map;
  }, [donors]);
  const maxCount = Math.max(1, ...Object.values(byGroup));

  return (
    <AppLayout title="Admin control center" description="Oversee donors, requests, and network activity." requireRole="admin">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total users" value={users.length} icon={Users} tone="info" />
        <StatCard label="Active donors" value={donors.filter((d) => d.available && d.verified).length} icon={Droplet} tone="primary" hint={`${donors.length} total`} />
        <StatCard label="Open requests" value={openRequests} icon={Activity} tone="warning" hint={`${totalRequests} lifetime`} />
        <StatCard label="Verified donations" value={donations.length} icon={CheckCircle2} tone="success" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border bg-card p-5 shadow-soft lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <div className="font-display text-lg font-semibold">Donor verifications</div>
              <div className="text-xs text-muted-foreground">Approve or reject new donor registrations</div>
            </div>
            <Badge variant="outline" className="border-primary/30 text-primary">{pending.length} pending</Badge>
          </div>
          <div className="overflow-hidden rounded-xl border">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Name</TableHead>
                  <TableHead>Group</TableHead>
                  <TableHead>City</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {donors.slice(0, 8).map((d) => (
                  <TableRow key={d.id}>
                    <TableCell>
                      <div className="font-medium">{d.name}</div>
                      <div className="text-xs text-muted-foreground">{d.email}</div>
                    </TableCell>
                    <TableCell>{d.bloodGroup && <BloodBadge group={d.bloodGroup} />}</TableCell>
                    <TableCell className="text-sm">{d.city}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{format(new Date(d.createdAt), "MMM d, yyyy")}</TableCell>
                    <TableCell className="text-right">
                      {d.verified ? (
                        <Badge className="border-success/30 bg-success/15 text-success" variant="outline"><ShieldCheck className="mr-1 size-3" />Verified</Badge>
                      ) : (
                        <div className="flex justify-end gap-2">
                          <Button size="sm" variant="outline" onClick={() => toast("Rejected.")}><XCircle className="size-3.5" /></Button>
                          <Button size="sm" onClick={() => { updateUser(d.id, { verified: true }); toast.success(`${d.name} verified`); }}>
                            <ShieldCheck className="mr-1 size-3.5" />Verify
                          </Button>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border bg-card p-5 shadow-soft">
            <div className="font-display text-lg font-semibold">Donors by blood group</div>
            <div className="mt-4 space-y-2.5">
              {BLOOD_GROUPS.map((g) => (
                <div key={g}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-mono font-semibold">{g}</span>
                    <span className="tabular-nums text-muted-foreground">{byGroup[g]}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${(byGroup[g] / maxCount) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border bg-card p-5 shadow-soft">
            <div className="font-display text-lg font-semibold">Recent activity</div>
            <ul className="mt-3 space-y-3 text-sm">
              {donations.slice(0, 4).map((d) => (
                <li key={d.id} className="flex items-start gap-3">
                  <div className="mt-0.5 grid size-7 place-items-center rounded-full bg-success/15 text-success"><CheckCircle2 className="size-3.5" /></div>
                  <div className="min-w-0">
                    <div className="truncate text-sm">Donation logged at {d.hospital}</div>
                    <div className="text-xs text-muted-foreground">{format(new Date(d.date), "MMM d, yyyy")} · {d.city}</div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border bg-card p-5 shadow-soft">
        <div className="mb-4 flex items-center justify-between">
          <div className="font-display text-lg font-semibold">Requests queue</div>
          <span className="text-xs text-muted-foreground">{openRequests} open</span>
        </div>
        <div className="overflow-x-auto rounded-xl border">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead>Patient</TableHead>
                <TableHead>Group</TableHead>
                <TableHead>Urgency</TableHead>
                <TableHead>Hospital</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {requests.map((r) => {
                const u = URGENCY_META[r.urgency];
                const s = STATUS_META[r.status];
                return (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium">{r.patientName}</TableCell>
                    <TableCell><BloodBadge group={r.bloodGroup} /></TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium ${u.className}`}>
                        <span className={`size-1.5 rounded-full ${u.dot}`} />{u.label}
                      </span>
                    </TableCell>
                    <TableCell className="text-sm">{r.hospital} · {r.city}</TableCell>
                    <TableCell><span className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${s.className}`}>{s.label}</span></TableCell>
                    <TableCell className="text-right">
                      {r.status !== "cancelled" && r.status !== "fulfilled" && (
                        <Button size="sm" variant="outline" onClick={() => { updateRequest(r.id, { status: "cancelled" }); toast("Request archived."); }}>Archive</Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>
    </AppLayout>
  );
}
