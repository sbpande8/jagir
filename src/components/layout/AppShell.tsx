"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import {
  BriefcaseIcon,
  LayoutDashboardIcon,
  SearchIcon,
  ClipboardListIcon,
  LogOutIcon,
  MenuIcon,
  XIcon,
  ChevronRightIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboardIcon },
  { href: "/jobs", label: "Find Jobs", icon: SearchIcon },
  { href: "/applications", label: "Applications", icon: ClipboardListIcon },
];

interface AppShellProps {
  firstName: string;
  lastName: string;
  email: string;
  children: React.ReactNode;
}

export default function AppShell({
  firstName,
  lastName,
  email,
  children,
}: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
    toast.success("Signed out");
  }

  const initials =
    `${firstName[0] ?? ""}${lastName[0] ?? ""}`.toUpperCase() || "JA";
  const displayName = firstName
    ? `${firstName}${lastName ? " " + lastName : ""}`
    : email;

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* ── Sidebar (desktop) ─────────────────────────────────────── */}
      <aside className="hidden lg:flex flex-col w-64 bg-slate-900 text-white shrink-0 fixed inset-y-0 left-0 z-30">
        {/* Logo */}
        <Link
          href="/dashboard"
          className="flex items-center gap-2.5 px-6 py-5 border-b border-white/10 hover:bg-white/5 transition-colors"
        >
          <BriefcaseIcon className="w-5 h-5 text-indigo-400" />
          <span className="font-bold text-lg tracking-tight">Jagir</span>
          <span className="text-xs text-indigo-400 font-normal">जागिर</span>
        </Link>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
                  active
                    ? "bg-indigo-600 text-white"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                )}
              >
                <Icon className="w-4 h-4" />
                {label}
                {active && (
                  <ChevronRightIcon className="w-3.5 h-3.5 ml-auto opacity-60" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* User */}
        <div className="border-t border-white/10 p-3">
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg">
            <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold shrink-0">
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">
                {displayName}
              </p>
              <p className="text-xs text-slate-400 truncate">{email}</p>
            </div>
            <button
              onClick={signOut}
              className="text-slate-400 hover:text-white transition-colors"
              title="Sign out"
            >
              <LogOutIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* ── Mobile header ─────────────────────────────────────────── */}
      <div className="lg:hidden fixed top-0 inset-x-0 z-40 bg-slate-900 text-white flex items-center justify-between px-4 h-14 border-b border-white/10">
        <Link href="/dashboard" className="flex items-center gap-2">
          <BriefcaseIcon className="w-5 h-5 text-indigo-400" />
          <span className="font-bold">Jagir</span>
        </Link>
        <button
          onClick={() => setMobileOpen((o) => !o)}
          className="text-slate-300 hover:text-white"
        >
          {mobileOpen ? (
            <XIcon className="w-5 h-5" />
          ) : (
            <MenuIcon className="w-5 h-5" />
          )}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-30 bg-slate-900/95 text-white pt-14">
          <nav className="px-4 py-4 space-y-1">
            {NAV.map(({ href, label, icon: Icon }) => {
              const active = pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium transition-all",
                    active
                      ? "bg-indigo-600 text-white"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  )}
                >
                  <Icon className="w-5 h-5" />
                  {label}
                </Link>
              );
            })}
            <button
              onClick={signOut}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium text-slate-300 hover:bg-slate-800 hover:text-white w-full mt-4"
            >
              <LogOutIcon className="w-5 h-5" />
              Sign out
            </button>
          </nav>
        </div>
      )}

      {/* ── Main content ──────────────────────────────────────────── */}
      <main className="flex-1 lg:ml-64 pt-14 lg:pt-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
