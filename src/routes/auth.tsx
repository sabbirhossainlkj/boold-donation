import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Droplet, HeartPulse, Shield, Siren, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { toast } from "sonner";
import { BLOOD_GROUPS, useBloodConnect, type Role, type BloodGroup } from "@/lib/bloodconnect-store";
import { z } from "zod";

interface AuthSearch { mode?: "signin" | "signup"; role?: Role; }

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): AuthSearch => ({
    mode: s.mode === "signup" ? "signup" : "signin",
    role: (["donor", "recipient", "admin"] as const).includes(s.role as Role) ? (s.role as Role) : undefined,
  }),
  head: () => ({ meta: [{ title: "Sign in · BloodConnect" }, { name: "description", content: "Sign in or create a donor / recipient account on BloodConnect." }] }),
  component: AuthPage,
});

const DEMO = [
  { role: "donor" as Role, email: "donor@demo.app", label: "Donor" },
  { role: "recipient" as Role, email: "recipient@demo.app", label: "Recipient" },
  { role: "admin" as Role, email: "admin@demo.app", label: "Admin" },
];

const ROLE_ICON: Record<Role, React.ComponentType<{ className?: string }>> = {
  donor: HeartPulse, recipient: Siren, admin: Shield,
};

const signupSchema = z.object({
  name: z.string().trim().min(2, "Name is too short").max(80),
  email: z.string().trim().email("Invalid email").max(160),
  phone: z.string().trim().min(6, "Phone is too short").max(20),
  city: z.string().trim().min(2).max(60),
});

function AuthPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const { login, signup } = useBloodConnect();
  const [tab, setTab] = useState<"signin" | "signup">(search.mode ?? "signin");
  const [role, setRole] = useState<Role>(search.role ?? "donor");
  const [email, setEmail] = useState("");

  const [form, setForm] = useState({ name: "", email: "", phone: "", city: "" });
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>("O+");

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    const u = login(email.trim());
    if (!u) { toast.error("No account found. Try a demo account below."); return; }
    toast.success(`Welcome back, ${u.name.split(" ")[0]}`);
    navigate({ to: `/${u.role}` });
  };

  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = signupSchema.safeParse(form);
    if (!parsed.success) { toast.error(parsed.error.issues[0].message); return; }
    const u = signup({
      name: parsed.data.name, email: parsed.data.email, phone: parsed.data.phone, city: parsed.data.city,
      role, bloodGroup: role === "donor" ? bloodGroup : undefined,
      available: role === "donor" ? true : undefined, verified: role === "admin",
    });
    toast.success(`Account created — welcome, ${u.name.split(" ")[0]}`);
    navigate({ to: `/${u.role}` });
  };

  const quickLogin = (e: string) => {
    const u = login(e);
    if (u) { toast.success(`Signed in as ${u.name}`); navigate({ to: `/${u.role}` }); }
  };

  const heroFacts = useMemo(() => ([
    "Real-time donor matching by blood group and city",
    "Verified network — every donor is ID-checked",
    "Track every donation in your personal history",
  ]), []);

  return (
    <div className="grid min-h-screen bg-surface-muted md:grid-cols-2">
      <div className="hidden flex-col justify-between bg-primary p-10 text-primary-foreground md:flex">
        <Link to="/" className="flex items-center gap-2">
          <div className="grid size-9 place-items-center rounded-xl bg-white/15 backdrop-blur">
            <Droplet className="size-5" fill="currentColor" />
          </div>
          <span className="font-display text-lg font-bold">BloodConnect</span>
        </Link>
        <div>
          <h2 className="font-display text-4xl font-bold leading-tight">A network built for the moments that matter most.</h2>
          <ul className="mt-8 space-y-3 text-primary-foreground/90">
            {heroFacts.map((t) => (<li key={t} className="flex items-start gap-3"><Droplet className="mt-0.5 size-4 shrink-0" fill="currentColor" /><span>{t}</span></li>))}
          </ul>
        </div>
        <div className="text-sm text-primary-foreground/75">Trusted by hospitals and community health teams.</div>
      </div>

      <div className="flex items-center justify-center p-4 md:p-10">
        <div className="w-full max-w-md rounded-2xl border bg-card p-6 shadow-card sm:p-8">
          <Link to="/" className="mb-4 flex items-center gap-2 md:hidden">
            <div className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground"><Droplet className="size-4" fill="currentColor" /></div>
            <span className="font-display font-bold">BloodConnect</span>
          </Link>
          <h1 className="font-display text-2xl font-bold">{tab === "signin" ? "Welcome back" : "Create your account"}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{tab === "signin" ? "Sign in to your BloodConnect account." : "Join the network — it takes a minute."}</p>

          <Tabs value={tab} onValueChange={(v) => setTab(v as "signin" | "signup")} className="mt-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="signin">Sign in</TabsTrigger>
              <TabsTrigger value="signup">Sign up</TabsTrigger>
            </TabsList>

            <TabsContent value="signin" className="mt-5">
              <form onSubmit={handleSignIn} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="pw">Password</Label>
                  <Input id="pw" type="password" placeholder="••••••••" />
                  <p className="text-[11px] text-muted-foreground">Demo mode — any password works.</p>
                </div>
                <Button type="submit" className="w-full">Sign in</Button>
              </form>
              <div className="mt-6">
                <div className="text-center text-xs uppercase tracking-wider text-muted-foreground">Try a demo account</div>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {DEMO.map((d) => {
                    const Icon = ROLE_ICON[d.role];
                    return (
                      <button key={d.role} onClick={() => quickLogin(d.email)}
                        className="flex flex-col items-center gap-1 rounded-xl border bg-background p-3 text-xs font-medium transition hover:border-primary hover:bg-primary/5">
                        <Icon className="size-4 text-primary" />{d.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="signup" className="mt-5">
              <div className="mb-4">
                <Label className="mb-2 block">I'm signing up as</Label>
                <div className="grid grid-cols-3 gap-2">
                  {(["donor", "recipient", "admin"] as Role[]).map((r) => {
                    const Icon = ROLE_ICON[r];
                    const active = role === r;
                    return (
                      <button type="button" key={r} onClick={() => setRole(r)}
                        className={`flex flex-col items-center gap-1 rounded-xl border p-3 text-xs font-medium capitalize transition ${active ? "border-primary bg-primary/10 text-primary" : "hover:border-primary/40 hover:bg-primary/5"}`}>
                        <Icon className="size-4" />{r}
                      </button>
                    );
                  })}
                </div>
              </div>
              <form onSubmit={handleSignUp} className="space-y-3.5">
                <div className="space-y-1.5"><Label htmlFor="name">Full name</Label>
                  <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required maxLength={80} /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5"><Label htmlFor="semail">Email</Label>
                    <Input id="semail" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required maxLength={160} /></div>
                  <div className="space-y-1.5"><Label htmlFor="phone">Phone</Label>
                    <Input id="phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required maxLength={20} /></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5"><Label htmlFor="city">City</Label>
                    <Input id="city" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} required maxLength={60} /></div>
                  {role === "donor" && (
                    <div className="space-y-1.5"><Label>Blood group</Label>
                      <Select value={bloodGroup} onValueChange={(v) => setBloodGroup(v as BloodGroup)}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>{BLOOD_GROUPS.map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}</SelectContent>
                      </Select></div>
                  )}
                </div>
                <Button type="submit" className="w-full"><User className="mr-1.5 size-4" />Create account</Button>
              </form>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
