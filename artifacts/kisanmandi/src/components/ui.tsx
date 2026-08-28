import { type ReactNode, useState } from "react";
import { Link, useLocation } from "wouter";
import { Bell, CircleHelp, LayoutDashboard, Leaf, LogOut, MapPin, Menu, Package, ReceiptIndianRupee, Search, Settings, Store, Ticket, Users, X } from "lucide-react";

export function Logo({ dark = false }: { dark?: boolean }) {
  return <Link href="/" data-testid="link-logo" className="flex items-center gap-2.5">
    <span className={`grid size-9 place-items-center rounded-xl ${dark ? "bg-[#f6be42] text-[#17382c]" : "bg-[#1e6349] text-[#f7c54d]"}`}><Leaf size={20} strokeWidth={2.5} /></span>
    <span className={`font-display text-xl font-bold tracking-tight ${dark ? "text-[#f8f1df]" : "text-[#17382c]"}`}>Kisan<span className={dark ? "text-[#f6be42]" : "text-[#c47b31]"}>Mandi</span></span>
  </Link>;
}

const farmerLinks = [
  ["/farmer", "Overview", LayoutDashboard],
  ["/farmer/listings", "My listings", Package],
  ["/farmer/markets", "Find a mandi", Store],
  ["/farmer/queue", "My queue", Ticket],
  ["/farmer/transactions", "Transactions", ReceiptIndianRupee],
  ["/farmer/notifications", "Updates", Bell],
] as const;
const adminLinks = [
  ["/admin", "Overview", LayoutDashboard],
  ["/admin/farmers", "Farmers", Users],
  ["/admin/listings", "Crop listings", Package],
  ["/admin/markets", "Markets", Store],
  ["/admin/queue", "Live queue", Ticket],
] as const;

export function AppShell({ children, role = "farmer" }: { children: ReactNode; role?: "farmer" | "admin" }) {
  const [location, setLocation] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const links = role === "admin" ? adminLinks : farmerLinks;
  const session = role === "farmer" ? localStorage.getItem("km-session") : null;
  const sessionUser = session ? (JSON.parse(session) as { name?: string }) : null;
  const name = role === "admin" ? "Mandi operations" : sessionUser?.name || "Ramesh Patel";
  return <div className="grain flex min-h-[100dvh] bg-background">
    <aside className={`fixed inset-y-0 left-0 z-40 flex w-[264px] flex-col bg-sidebar px-4 py-5 text-sidebar-foreground shadow-xl transition-transform md:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
      <div className="flex items-center justify-between px-2"><Logo dark /><button className="rounded-lg p-2 hover:bg-sidebar-accent md:hidden" onClick={() => setMobileOpen(false)} data-testid="button-close-menu"><X size={18} /></button></div>
      <div className="mt-8 rounded-xl border border-sidebar-border bg-sidebar-accent/70 p-3">
        <p className="font-mono-app text-[10px] uppercase tracking-[.18em] text-sidebar-foreground/55">{role === "admin" ? "Control room" : "Farmer account"}</p>
        <p className="mt-1 font-semibold">{name}</p>
        <p className="mt-0.5 text-xs text-sidebar-foreground/60">{role === "admin" ? "Nashik APMC · Operator" : "KM-10482 · Nashik, MH"}</p>
      </div>
      <nav className="mt-7 flex-1 space-y-1">
        <p className="mb-2 px-3 font-mono-app text-[10px] uppercase tracking-[.18em] text-sidebar-foreground/45">Workspace</p>
        {links.map(([href, label, Icon]) => <Link key={href} href={href} onClick={() => setMobileOpen(false)} data-testid={`link-nav-${label.toLowerCase().replaceAll(" ", "-")}`} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium ${location === href ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm" : "text-sidebar-foreground/72 hover:bg-sidebar-accent hover:text-sidebar-foreground"}`}><Icon size={18} strokeWidth={1.8} /><span>{label}</span>{label === "Updates" && <span className="ml-auto grid size-5 place-items-center rounded-full bg-[#c47b31] text-[10px] font-bold text-white">3</span>}</Link>)}
      </nav>
      <div className="space-y-1 border-t border-sidebar-border pt-4">
        {role === "farmer" && <Link href="/farmer/profile" data-testid="link-profile" className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-sidebar-foreground/70 hover:bg-sidebar-accent"><Settings size={18} />Profile & settings</Link>}
        <button onClick={() => { localStorage.removeItem("km-session"); setLocation("/login"); }} data-testid="button-logout" className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm text-sidebar-foreground/70 hover:bg-sidebar-accent"><LogOut size={18} />Sign out</button>
      </div>
    </aside>
    {mobileOpen && <button aria-label="Close navigation" onClick={() => setMobileOpen(false)} className="fixed inset-0 z-30 bg-[#17382c]/40 md:hidden" data-testid="button-overlay-close" />}
    <main className="w-full md:pl-[264px]">
      <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between border-b border-border bg-background/90 px-5 backdrop-blur md:px-10">
        <button onClick={() => setMobileOpen(true)} className="rounded-lg p-2 hover:bg-muted md:hidden" data-testid="button-open-menu"><Menu size={22} /></button>
        <div className="hidden items-center gap-2 text-xs text-muted-foreground md:flex"><span className="size-2 rounded-full bg-[#6e9a45]" />Mandi network live <span className="text-border">/</span> {role === "admin" ? "Operations" : "Farmer workspace"}</div>
        <div className="ml-auto flex items-center gap-3">
          <Link href={role === "admin" ? "/admin/queue" : "/farmer/notifications"} className="relative rounded-xl p-2.5 text-muted-foreground hover:bg-muted hover:text-foreground" data-testid="link-header-notifications"><Bell size={19} /><span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-[#c47b31]" /></Link>
          <div className="hidden h-7 w-px bg-border sm:block" /><div className="grid size-9 place-items-center rounded-full bg-[#e7bd67] text-sm font-bold text-[#17382c]">{role === "admin" ? "OP" : "RK"}</div>
        </div>
      </header>
      <div className="page-enter">{children}</div>
    </main>
  </div>;
}

export function Page({ eyebrow, title, description, action, children }: { eyebrow?: string; title: string; description?: string; action?: ReactNode; children: ReactNode }) {
  return <div className="mx-auto max-w-[1420px] px-5 py-7 md:px-10 md:py-10"><div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div>{eyebrow && <p className="font-mono-app text-[10px] uppercase tracking-[.2em] text-[#b26e2b]">{eyebrow}</p>}<h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-foreground md:text-4xl">{title}</h1>{description && <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{description}</p>}</div>{action}</div>{children}</div>;
}

export function Button({ children, variant = "primary", className = "", ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" | "danger" }) {
  const styles = { primary: "bg-primary text-primary-foreground hover:brightness-110 shadow-sm", secondary: "border border-border bg-card text-foreground hover:bg-muted", ghost: "text-muted-foreground hover:bg-muted hover:text-foreground", danger: "bg-destructive text-destructive-foreground hover:brightness-110" };
  return <button {...props} className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50 ${styles[variant]} ${className}`}>{children}</button>;
}
export function Card({ children, className = "", ...props }: React.HTMLAttributes<HTMLDivElement>) { return <div {...props} className={`rounded-2xl border border-card-border bg-card shadow-[0_8px_30px_-24px_rgba(23,56,44,.4)] ${className}`}>{children}</div>; }
export function Status({ value }: { value?: string }) { const v = (value || "unknown").toLowerCase(); const styles = v.includes("open") || v.includes("active") || v.includes("verified") || v.includes("completed") || v.includes("called") ? "bg-[#e3f0dc] text-[#3d6c37]" : v.includes("busy") || v.includes("pending") || v.includes("processing") || v.includes("queued") ? "bg-[#fff0cc] text-[#9a641d]" : v.includes("closed") || v.includes("cancel") || v.includes("skip") || v.includes("suspend") ? "bg-[#f8dfd7] text-[#a44f3a]" : "bg-muted text-muted-foreground"; return <span data-testid={`status-${v}`} className={`inline-flex self-start items-center rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ${styles}`}><span className="mr-1.5 size-1.5 rounded-full bg-current opacity-70" />{v}</span>; }
export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) { return <div className="rounded-2xl border border-dashed border-border bg-card/50 px-6 py-14 text-center"><div className="mx-auto grid size-12 place-items-center rounded-2xl bg-secondary text-primary"><Leaf size={22} /></div><h3 className="mt-4 font-display text-xl font-bold">{title}</h3><p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">{body}</p>{action && <div className="mt-5">{action}</div>}</div>; }
export function Loading({ rows = 4 }: { rows?: number }) { return <div className="space-y-3" aria-label="Loading"><div className="h-8 w-40 animate-pulse rounded-lg bg-muted" />{Array.from({ length: rows }).map((_, i) => <div key={i} className="h-16 animate-pulse rounded-xl bg-muted/70" />)}</div>; }
export function ErrorState({ retry }: { retry?: () => void }) { return <div className="rounded-2xl border border-[#e9c4b8] bg-[#fff4ef] px-6 py-12 text-center"><CircleHelp className="mx-auto text-[#a44f3a]" size={28} /><h3 className="mt-3 font-display text-xl font-bold">Could not load this view</h3><p className="mt-1 text-sm text-muted-foreground">The mandi network is taking a moment. Please try again.</p>{retry && <Button variant="secondary" onClick={retry} className="mt-5">Retry</Button>}</div>; }
export function Field({ label, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string; "data-testid"?: string }) { return <label className="block"><span className="mb-1.5 block text-xs font-semibold text-muted-foreground">{label}</span><input {...props} data-testid={props["data-testid"] || `input-${label.toLowerCase().replaceAll(" ", "-")}`} className="w-full rounded-xl border border-input bg-background px-3.5 py-3 text-sm outline-none placeholder:text-muted-foreground/60 focus:border-primary focus:ring-2 focus:ring-primary/15" /></label>; }
export function SelectField({ label, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { label: string; "data-testid"?: string }) { return <label className="block"><span className="mb-1.5 block text-xs font-semibold text-muted-foreground">{label}</span><select {...props} data-testid={props["data-testid"] || `select-${label.toLowerCase().replaceAll(" ", "-")}`} className="w-full rounded-xl border border-input bg-background px-3.5 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15">{children}</select></label>; }
export function Metric({ label, value, detail, accent = "green" }: { label: string; value: string | number; detail?: string; accent?: "green" | "gold" | "orange" }) { return <Card className="relative overflow-hidden p-5"><div className={`absolute right-0 top-0 h-full w-1 ${accent === "gold" ? "bg-[#e7b844]" : accent === "orange" ? "bg-[#c47b31]" : "bg-[#57865d]"}`} /><p className="text-xs font-semibold text-muted-foreground">{label}</p><p data-testid={`metric-${label.toLowerCase().replaceAll(" ", "-")}`} className="mt-2 font-display text-3xl font-bold tracking-tight">{value}</p>{detail && <p className="mt-1 text-xs text-muted-foreground">{detail}</p>}</Card>; }
export function SearchBox({ value, onChange, placeholder = "Search..." }: { value: string; onChange: (v: string) => void; placeholder?: string }) { return <div className="relative"><Search size={17} className="absolute left-3.5 top-3.5 text-muted-foreground" /><input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} data-testid="input-search" className="w-full rounded-xl border border-input bg-card py-3 pl-10 pr-4 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" /></div>; }
export function SectionTitle({ children, link }: { children: ReactNode; link?: ReactNode }) { return <div className="mb-4 flex items-center justify-between"><h2 className="font-display text-xl font-bold">{children}</h2>{link}</div>; }