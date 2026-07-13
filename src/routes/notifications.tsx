import { createFileRoute } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Bell, CheckCircle2, Info, Siren } from "lucide-react";
import { useBloodConnect, type Notification } from "@/lib/bloodconnect-store";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/notifications")({
  head: () => ({ meta: [{ title: "Notifications · BloodConnect" }] }),
  component: NotificationsPage,
});

const KIND_META: Record<Notification["kind"], { icon: React.ComponentType<{ className?: string }>; tone: string }> = {
  match: { icon: Siren, tone: "bg-primary/10 text-primary" },
  status: { icon: CheckCircle2, tone: "bg-success/15 text-success" },
  reminder: { icon: Bell, tone: "bg-warning/20 text-warning-foreground" },
  system: { icon: Info, tone: "bg-info/10 text-info" },
};

function NotificationsPage() {
  const { currentUser, notifs, markNotifRead, markAllRead } = useBloodConnect();
  const mine = notifs.filter((n) => currentUser && n.userId === currentUser.id).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  const unread = mine.filter((n) => !n.read).length;

  return (
    <AppLayout
      title="Notifications"
      description={`${unread} unread`}
      actions={<Button variant="outline" size="sm" onClick={() => currentUser && markAllRead(currentUser.id)} disabled={unread === 0}>Mark all as read</Button>}
    >
      <div className="rounded-2xl border bg-card p-2 shadow-soft sm:p-3">
        {mine.length === 0 ? (
          <div className="rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">
            You're all caught up.
          </div>
        ) : (
          <ul className="divide-y">
            {mine.map((n) => {
              const meta = KIND_META[n.kind];
              const Icon = meta.icon;
              return (
                <li key={n.id} className={cn("flex items-start gap-3 rounded-xl p-3 transition hover:bg-muted/40", !n.read && "bg-primary/5")}>
                  <div className={cn("mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl", meta.tone)}>
                    <Icon className="size-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <div className={cn("font-medium", !n.read && "text-foreground")}>{n.title}</div>
                      {!n.read && <span className="rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-medium text-primary-foreground">New</span>}
                      <span className="ml-auto text-xs text-muted-foreground">{formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}</span>
                    </div>
                    <p className="mt-0.5 text-sm text-muted-foreground">{n.body}</p>
                  </div>
                  {!n.read && (
                    <Button size="sm" variant="ghost" onClick={() => markNotifRead(n.id)}>Mark read</Button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </AppLayout>
  );
}
