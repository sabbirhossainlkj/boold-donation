import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Clock, Droplet, HeartPulse, Menu, ShieldCheck, Siren, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "BloodConnect — Find blood donors in emergencies" },
      { name: "description", content: "Match verified blood donors with patients in real time. Search by blood group and city, post emergency requests, save lives." },
    ],
  }),
  component: Landing,
});

const GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

function Landing() {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/85 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 md:px-8">
          <Link to="/" className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-glow">
              <Droplet className="size-5" fill="currentColor" />
            </div>
            <span className="font-display text-lg font-bold tracking-tight">BloodConnect</span>
          </Link>
          <nav className="hidden items-center gap-7 text-sm text-muted-foreground md:flex">
            <a href="#how" className="hover:text-foreground">How it works</a>
            <a href="#who" className="hover:text-foreground">Who it's for</a>
            <a href="#trust" className="hover:text-foreground">Trust & safety</a>
          </nav>
          <div className="hidden items-center gap-2 md:flex">
            <Button asChild variant="ghost"><Link to="/auth">Sign in</Link></Button>
            <Button asChild><Link to="/auth" search={{ mode: "signup" }}>Get started</Link></Button>
          </div>
          <button className="rounded-lg p-2 hover:bg-muted md:hidden" onClick={() => setOpen((v) => !v)} aria-label="Menu">
            <Menu className="size-5" />
          </button>
        </div>
        {open && (
          <div className="border-t border-border/60 bg-background md:hidden">
            <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-3">
              <a href="#how" className="rounded-md px-2 py-2 text-sm hover:bg-muted" onClick={() => setOpen(false)}>How it works</a>
              <a href="#who" className="rounded-md px-2 py-2 text-sm hover:bg-muted" onClick={() => setOpen(false)}>Who it's for</a>
              <a href="#trust" className="rounded-md px-2 py-2 text-sm hover:bg-muted" onClick={() => setOpen(false)}>Trust & safety</a>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Button asChild variant="outline"><Link to="/auth">Sign in</Link></Button>
                <Button asChild><Link to="/auth" search={{ mode: "signup" }}>Get started</Link></Button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 -z-10 opacity-70"
          style={{ background: "radial-gradient(60% 55% at 85% 10%, oklch(0.9 0.08 25 / 0.55), transparent 60%), radial-gradient(50% 45% at 15% 90%, oklch(0.95 0.03 25 / 0.7), transparent 60%)" }}
          aria-hidden
        />
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-2 md:items-center md:px-8 md:py-24">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              <span className="grid size-1.5 shrink-0 rounded-full bg-primary" />
              Live emergency network
            </span>
            <h1 className="mt-4 font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl md:text-6xl">
              Every second counts.<br />
              <span className="text-primary">Find blood, save a life.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              BloodConnect matches verified donors with patients in real time.
              Search by blood group and city, post emergency requests, and track every donation — all in one healthcare‑grade platform.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg" className="shadow-glow">
                <Link to="/auth" search={{ mode: "signup", role: "donor" }}>
                  <HeartPulse className="mr-2 size-5" />Become a donor
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/auth" search={{ mode: "signup", role: "recipient" }}>
                  <Siren className="mr-2 size-5" />Request blood
                </Link>
              </Button>
            </div>
            <div className="mt-8 grid max-w-md grid-cols-3 gap-4">
              {[
                { k: "12,400+", v: "Verified donors" },
                { k: "3,850", v: "Lives helped" },
                { k: "< 8 min", v: "Avg match time" },
              ].map((s) => (
                <div key={s.v}>
                  <div className="font-display text-2xl font-bold text-primary">{s.k}</div>
                  <div className="text-xs text-muted-foreground">{s.v}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="rounded-3xl border bg-card p-6 shadow-card">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Nearest match</div>
                  <div className="mt-1 font-display text-lg font-semibold">Lilavati Hospital · Mumbai</div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                  <Clock className="size-3" />Critical
                </span>
              </div>
              <div className="mt-5 grid grid-cols-4 gap-2">
                {GROUPS.map((g) => (
                  <div key={g} className={`rounded-xl border p-3 text-center ${g === "O+" ? "border-primary/40 bg-primary/10" : "bg-surface-muted"}`}>
                    <div className={`font-display text-lg font-bold ${g === "O+" ? "text-primary" : ""}`}>{g}</div>
                    <div className="text-[10px] text-muted-foreground">{Math.floor(Math.random() * 40) + 5} donors</div>
                  </div>
                ))}
              </div>
              <div className="mt-5 space-y-2">
                {[
                  { name: "Aarav S.", group: "O+", km: "1.2 km", status: "Available" },
                  { name: "Vikram R.", group: "O+", km: "2.4 km", status: "Available" },
                  { name: "Rohan V.", group: "O+", km: "3.9 km", status: "En route" },
                ].map((d) => (
                  <div key={d.name} className="flex items-center justify-between rounded-xl border bg-background p-3">
                    <div className="flex items-center gap-3">
                      <div className="grid size-9 place-items-center rounded-full bg-primary/10 font-mono text-xs font-bold text-primary">{d.group}</div>
                      <div>
                        <div className="text-sm font-medium">{d.name}</div>
                        <div className="text-xs text-muted-foreground">{d.km} away</div>
                      </div>
                    </div>
                    <span className="text-xs font-medium text-success">{d.status}</span>
                  </div>
                ))}
              </div>
              <Button className="mt-5 w-full">Notify donors <ArrowRight className="ml-1.5 size-4" /></Button>
            </div>
            <div className="absolute -bottom-4 -left-4 hidden rounded-2xl border bg-card px-4 py-3 shadow-card md:block">
              <div className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-success" />
                <span className="text-xs font-medium">Verified donor network</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="border-t border-border/60 bg-surface-muted py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <div className="max-w-2xl">
            <div className="text-sm font-medium text-primary">How it works</div>
            <h2 className="mt-2 font-display text-3xl font-bold sm:text-4xl">Three steps between crisis and calm.</h2>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              { n: "01", t: "Post the request", d: "Recipients share blood group, hospital, and urgency. Requests broadcast in seconds." },
              { n: "02", t: "Match nearby donors", d: "We alert compatible, verified donors closest to the hospital in real time." },
              { n: "03", t: "Track to fulfillment", d: "See donor confirmations, contact directly, and log the donation to history." },
            ].map((s) => (
              <div key={s.n} className="rounded-2xl border bg-card p-6 shadow-soft">
                <div className="font-mono text-xs font-semibold text-primary">{s.n}</div>
                <div className="mt-2 font-display text-lg font-semibold">{s.t}</div>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Who it's for */}
      <section id="who" className="py-16 md:py-24">
        <div className="mx-auto grid max-w-7xl gap-5 px-4 md:grid-cols-3 md:px-8">
          {[
            { icon: HeartPulse, t: "For donors", d: "Manage availability, get alerts for compatible requests, and keep a full donation record.", cta: "Register as donor", role: "donor" as const },
            { icon: Siren, t: "For recipients", d: "Broadcast emergency requests, chat with matched donors, and track fulfillment status.", cta: "Request blood", role: "recipient" as const },
            { icon: Users, t: "For hospitals & admins", d: "Verify donors, manage requests, and monitor supply across your regions.", cta: "Contact us", role: "admin" as const },
          ].map((c) => (
            <div key={c.t} className="group rounded-2xl border bg-card p-6 shadow-soft transition hover:shadow-card">
              <div className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary">
                <c.icon className="size-5" />
              </div>
              <div className="mt-4 font-display text-xl font-semibold">{c.t}</div>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{c.d}</p>
              <Button asChild variant="ghost" className="mt-4 -ml-3 text-primary hover:bg-primary/10 hover:text-primary">
                <Link to="/auth" search={{ mode: "signup", role: c.role }}>{c.cta} <ArrowRight className="ml-1.5 size-4" /></Link>
              </Button>
            </div>
          ))}
        </div>
      </section>

      {/* Trust */}
      <section id="trust" className="border-t border-border/60 bg-surface-muted py-16 md:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 md:grid-cols-2 md:items-center md:px-8">
          <div>
            <div className="text-sm font-medium text-primary">Trust & safety</div>
            <h2 className="mt-2 font-display text-3xl font-bold sm:text-4xl">Built with clinical-grade safeguards.</h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              Every donor is ID-verified. Contact info stays private until both sides accept a match. Requests are auditable end‑to‑end.
            </p>
            <ul className="mt-6 space-y-3">
              {[
                "ID and eligibility verification for every donor",
                "Privacy-first messaging with no exposed phone numbers",
                "Full audit trail from request to donation",
                "24/7 emergency dispatch dashboard for admins",
              ].map((t) => (
                <li key={t} className="flex items-start gap-3 text-sm">
                  <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl border bg-gradient-to-br from-primary to-[oklch(0.5_0.2_20)] p-8 text-primary-foreground shadow-glow">
            <div className="font-display text-2xl font-semibold">Ready when someone can't wait.</div>
            <p className="mt-3 text-primary-foreground/90">Join thousands of donors on standby across the country.</p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Button asChild size="lg" variant="secondary" className="bg-white text-primary hover:bg-white/90">
                <Link to="/auth" search={{ mode: "signup", role: "donor" }}>Become a donor</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-white/40 bg-white/0 text-white hover:bg-white/10 hover:text-white">
                <Link to="/auth">Sign in</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-border/60 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 text-sm text-muted-foreground md:flex-row md:px-8">
          <div className="flex items-center gap-2">
            <Droplet className="size-4 text-primary" fill="currentColor" />
            <span>© {new Date().getFullYear()} BloodConnect. A humanitarian project.</span>
          </div>
          <div className="flex gap-5">
            <a href="#" className="hover:text-foreground">Privacy</a>
            <a href="#" className="hover:text-foreground">Terms</a>
            <a href="#" className="hover:text-foreground">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
