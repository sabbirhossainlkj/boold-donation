import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { type ReactNode } from "react";
import {
  Bell, Droplet, History, LayoutDashboard, LogOut, Search, Settings, Shield, Siren, Users,
} from "lucide-react";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useBloodConnect, type Role } from "@/lib/bloodconnect-store";
import { cn } from "@/lib/utils";

interface NavItem { to: string; label: string; icon: React.ComponentType<{ className?: string }>; }

const NAV: Record<Role, NavItem[]> = {
  donor: [
    { to: "/donor", label: "Dashboard", icon: LayoutDashboard },
    { to: "/search", label: "Find requests", icon: Search },
    { to: "/history", label: "Donation history", icon: History },
    { to: "/notifications", label: "Notifications", icon: Bell },
    { to: "/settings", label: "Profile", icon: Settings },
  ],
  recipient: [
    { to: "/recipient", label: "Dashboard", icon: LayoutDashboard },
    { to: "/request", label: "New request", icon: Siren },
    { to: "/search", label: "Find donors", icon: Search },
    { to: "/notifications", label: "Notifications", icon: Bell },
    { to: "/settings", label: "Profile", icon: Settings },
  ],
  admin: [
    { to: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { to: "/search", label: "Donors", icon: Users },
    { to: "/notifications", label: "Notifications", icon: Bell },
    { to: "/settings", label: "Profile", icon: Settings },
  ],
};

function SidebarInner() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const { currentUser, notifs, logout } = useBloodConnect();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  if (!currentUser) return null;
  const items = NAV[currentUser.role];
  const unread = notifs.filter((n) => n.userId === currentUser.id && !n.read).length;

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border">
        <div className="flex items-center gap-2.5 px-2 py-2">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground shadow-glow">
            <Droplet className="size-5" fill="currentColor" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <div className="font-display text-base font-semibold leading-none">BloodConnect</div>
              <div className="mt-1 truncate text-[11px] text-muted-foreground capitalize">{currentUser.role} portal</div>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((it) => {
                const active = pathname === it.to;
                const Icon = it.icon;
                return (
                  <SidebarMenuItem key={it.to}>
                    <SidebarMenuButton asChild isActive={active} tooltip={it.label}>
                      <Link to={it.to} className="flex items-center gap-2">
                        <Icon className="size-4" />
                        {!collapsed && <span className="flex-1">{it.label}</span>}
                        {!collapsed && it.to === "/notifications" && unread > 0 && (
                          <span className="rounded-md bg-primary/15 px-1.5 py-0.5 text-[11px] tabular-nums text-primary">{unread}</span>
                        )}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border">
        <div className={cn("flex items-center gap-2 px-2 py-2", collapsed && "justify-center")}>
          <Avatar className="size-8">
            <AvatarFallback className="bg-accent text-accent-foreground text-xs font-semibold">
              {currentUser.name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
            </AvatarFallback>
          </Avatar>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium">{currentUser.name}</div>
              <div className="truncate text-[11px] text-muted-foreground">{currentUser.email}</div>
            </div>
          )}
          {!collapsed && (
            <Button size="icon" variant="ghost" onClick={() => { logout(); navigate({ to: "/" }); }} aria-label="Sign out">
              <LogOut className="size-4" />
            </Button>
          )}
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}

interface AppLayoutProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  requireRole?: Role | Role[];
}

export function AppLayout({ title, description, actions, children, requireRole }: AppLayoutProps) {
  const { ready, currentUser, notifs } = useBloodConnect();
  const navigate = useNavigate();

  if (!ready) {
    return <div className="grid min-h-screen place-items-center text-sm text-muted-foreground">Loading…</div>;
  }
  if (!currentUser) {
    if (typeof window !== "undefined") navigate({ to: "/auth" });
    return null;
  }
  const roles = requireRole ? (Array.isArray(requireRole) ? requireRole : [requireRole]) : null;
  if (roles && !roles.includes(currentUser.role)) {
    return (
      <div className="grid min-h-screen place-items-center bg-surface-muted p-6">
        <div className="max-w-md rounded-2xl border bg-card p-8 text-center shadow-card">
          <Shield className="mx-auto size-8 text-primary" />
          <h1 className="mt-3 font-display text-xl font-semibold">Restricted area</h1>
          <p className="mt-1 text-sm text-muted-foreground">This page is for {roles.join(" / ")} accounts only.</p>
          <Button className="mt-4" onClick={() => navigate({ to: `/${currentUser.role}` })}>Go to my dashboard</Button>
        </div>
      </div>
    );
  }

  const unread = notifs.filter((n) => n.userId === currentUser.id && !n.read).length;

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-surface-muted">
        <SidebarInner />
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-border/70 bg-background/85 px-4 py-3 backdrop-blur md:px-8">
            <SidebarTrigger />
            <div className="min-w-0 flex-1">
              <h1 className="truncate font-display text-lg font-semibold sm:text-xl">{title}</h1>
              {description && <p className="hidden truncate text-xs text-muted-foreground sm:block">{description}</p>}
            </div>
            <Link to="/notifications" className="relative rounded-lg p-2 hover:bg-muted" aria-label="Notifications">
              <Bell className="size-5" />
              {unread > 0 && (
                <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-medium text-primary-foreground">
                  {unread}
                </span>
              )}
            </Link>
            {currentUser.role === "recipient" && (
              <Button asChild size="sm" className="hidden sm:inline-flex">
                <Link to="/request"><Siren className="mr-1.5 size-4" />Emergency request</Link>
              </Button>
            )}
          </header>

          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 md:px-8 md:py-8">
            {(description || actions) && (
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3 sm:hidden">
                {description && <p className="text-sm text-muted-foreground">{description}</p>}
                {actions}
              </div>
            )}
            {actions && (
              <div className="mb-6 hidden items-center justify-end gap-2 sm:flex">{actions}</div>
            )}
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

export function StatCard({ label, value, hint, icon: Icon, tone = "default" }: {
  label: string; value: string | number; hint?: string;
  icon: React.ComponentType<{ className?: string }>;
  tone?: "default" | "primary" | "success" | "warning" | "info";
}) {
  const tones: Record<string, string> = {
    default: "bg-muted text-foreground",
    primary: "bg-primary/10 text-primary",
    success: "bg-success/15 text-success",
    warning: "bg-warning/20 text-warning-foreground",
    info: "bg-info/10 text-info",
  };
  return (
    <div className="rounded-2xl border bg-card p-5 shadow-soft">
      <div className="flex items-center justify-between">
        <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</div>
        <div className={cn("grid size-9 place-items-center rounded-xl", tones[tone])}>
          <Icon className="size-4" />
        </div>
      </div>
      <div className="mt-3 font-display text-3xl font-semibold tabular-nums">{value}</div>
      {hint && <div className="mt-1 text-xs text-muted-foreground">{hint}</div>}
    </div>
  );
}

export function BloodBadge({ group, className }: { group: string; className?: string }) {
  return (
    <Badge className={cn("gap-1 rounded-md border border-primary/20 bg-primary/10 px-2 py-0.5 font-mono text-xs font-semibold text-primary hover:bg-primary/15", className)}>
      <Droplet className="size-3" fill="currentColor" />{group}
    </Badge>
  );
}
