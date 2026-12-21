"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { CalendarDays, ChevronDown, Heart, LayoutDashboard, LogOut, Menu, Settings, X } from "lucide-react";
import { toast } from "sonner";
import { Logo } from "./logo";
import { ThemeToggle } from "@/providers/theme-toggle";
import { useAuth } from "@/providers/auth-provider";
import { buttonClass } from "./ui/button";
import { Badge } from "./ui/misc";
import { cn, initials } from "@/lib/utils";

const links = [
  { href: "/", label: "Home" },
  { href: "/doctors", label: "Find Specialists" },
  { href: "/departments", label: "Clinics & Departments" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/ai-assistant", label: "AI Health Assistant" },
];

const roleLabel = { admin: "Admin", operator: "Doctor", user: "Patient" } as const;

export function Navbar() {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);

  const dash = user ? `/dashboard/${user.role === "user" ? "patient" : user.role}` : "/login";
  const queueLabel = user?.role === "operator" ? "Schedule Queue" : "My Appointments";

  async function doLogout() {
    await logout();
    setMenu(false);
    setOpen(false);
    toast.success("You have been logged out");
    router.push("/");
    router.refresh();
  }

  const avatar = user && (
    user.image ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={user.image} alt="" className="h-9 w-9 rounded-full object-cover" />
    ) : (
      <span className="grid h-9 w-9 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">{initials(user.name)}</span>
    )
  );

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {links.map((l) => (
            <Link key={l.href} href={l.href} aria-current={pathname === l.href ? "page" : undefined}
              className={cn("rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted", pathname === l.href && "bg-muted text-primary")}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          {!loading && !user && (
            <div className="hidden items-center gap-2 sm:flex">
              <Link href="/login" className={buttonClass({ variant: "ghost", size: "sm" })}>Login</Link>
              <Link href="/register" className={buttonClass({ size: "sm" })}>Register</Link>
            </div>
          )}
          {user && (
            <div className="relative">
              <button onClick={() => setMenu((v) => !v)} aria-haspopup="menu" aria-expanded={menu}
                className="flex items-center gap-2 rounded-xl p-1 pr-2 hover:bg-muted">
                {avatar}
                <span className="hidden text-left sm:block">
                  <span className="block max-w-32 truncate text-sm font-semibold leading-tight">{user.name}</span>
                  <Badge tone="info" className="px-1.5 py-0 text-[10px]">{roleLabel[user.role]}</Badge>
                </span>
                <ChevronDown className="h-4 w-4 text-muted-foreground" aria-hidden />
              </button>
              {menu && (
                <div role="menu" className="absolute right-0 mt-2 w-56 rounded-2xl border border-border bg-card p-1.5 shadow-xl" onClick={() => setMenu(false)}>
                  <Link role="menuitem" href={dash} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-muted"><LayoutDashboard className="h-4 w-4" />Dashboard</Link>
                  {user.role !== "admin" && (
                    <Link role="menuitem" href={dash + (user.role === "operator" ? "?tab=queue" : "?tab=appointments")} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-muted"><CalendarDays className="h-4 w-4" />{queueLabel}</Link>
                  )}
                  {user.role === "user" && <Link role="menuitem" href="/saved" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-muted"><Heart className="h-4 w-4" />Saved Specialists</Link>}
                  <Link role="menuitem" href="/profile" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-muted"><Settings className="h-4 w-4" />Profile Settings</Link>
                  <button role="menuitem" onClick={doLogout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-danger hover:bg-muted"><LogOut className="h-4 w-4" />Logout</button>
                </div>
              )}
            </div>
          )}
          <button className="inline-flex h-10 w-10 items-center justify-center rounded-xl hover:bg-muted lg:hidden" onClick={() => setOpen((v) => !v)} aria-label="Toggle menu" aria-expanded={open}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-border bg-background px-4 py-3 lg:hidden" aria-label="Mobile">
          {links.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-3 text-sm font-medium hover:bg-muted">{l.label}</Link>
          ))}
          {!user && !loading && (
            <div className="mt-2 flex gap-2">
              <Link href="/login" onClick={() => setOpen(false)} className={buttonClass({ variant: "outline" }, "flex-1")}>Login</Link>
              <Link href="/register" onClick={() => setOpen(false)} className={buttonClass({}, "flex-1")}>Register</Link>
            </div>
          )}
        </nav>
      )}
    </header>
  );
}
