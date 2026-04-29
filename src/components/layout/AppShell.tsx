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
  SettingsIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboardIcon },
  { href: "/jobs", label: "Find Jobs", icon: SearchIcon },
  { href: "/applications", label: "Applications", icon: ClipboardListIcon },
  { href: "/settings", label: "Settings", icon: SettingsIcon },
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
    <div className="min-h-screen bg-[#0F0F14] flex">
      {/* ── Sidebar (desktop) ─────────────────────────────────────── */}
      <aside className="hidden lg:flex flex-col w-60 bg-[#18181B] text-white shrink-0 fixed inset-y-0 left-0 z-30">
        {/* Logo */}
        <Link
          href="/dashboard"
          className="flex items-center gap-2.5 px-5 py-5 border-b border-white/8 hover:bg-white/5 transition-colors"
        >
          <div className="w-6 h-6 rounded-md bg-indigo-600 flex items-center justify-center shrink-0">
            <BriefcaseIcon className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="font-bold text-base tracking-tight">Jagir</span>
          <span className="text-xs text-zinc-500 font-normal ml-0.5">जागिर</span>
        </Link>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5">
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
                    : "text-zinc-400 hover:bg-white/8 hover:text-white"
                )}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* User */}
        <div className="border-t border-white/8 p-3">
          <div className="flex items-center gap-3 px-2 py-2 rounded-lg">
            <div className="w-7 h-7 rounded-full bg-indigo-600 flex items-center justify-center text-[11px] font-bold shrink-0">
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-white truncate leading-tight">
                {displayName}
              </p>
              <p className="text-[10px] text-zinc-500 truncate leading-tight mt-0.5">{email}</p>
            </div>
            <button
              onClick={signOut}
              className="text-zinc-500 hover:text-white transition-colors"
              title="Sign out"
            >
              <LogOutIcon className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* ── Mobile header ─────────────────────────────────────────── */}
      <div className="lg:hidden fixed top-0 inset-x-0 z-40 bg-[#18181B] text-white flex items-center justify-between px-4 h-14 border-b border-white/10">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-indigo-600 flex items-center justify-center">
            <BriefcaseIcon className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="font-bold text-sm tracking-tight">Jagir</span>
        </Link>
        <button
          onClick={() => setMobileOpen((o) => !o)}
          className="text-zinc-400 hover:text-white"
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
        <div className="lg:hidden fixed inset-0 z-30 bg-[#18181B] text-white pt-14">
          <nav className="px-4 py-4 space-y-0.5">
            {NAV.map(({ href, label, icon: Icon }) => {
              const active = pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all",
                    active
                      ? "bg-indigo-600 text-white"
                      : "text-zinc-400 hover:bg-white/8 hover:text-white"
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </Link>
              );
            })}
            <button
              onClick={signOut}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-zinc-400 hover:bg-white/8 hover:text-white w-full mt-4"
            >
              <LogOutIcon className="w-4 h-4" />
              Sign out
            </button>
          </nav>
        </div>
      )}

      {/* ── Main content ──────────────────────────────────────────── */}
      <main className="flex-1 lg:ml-60 pt-14 lg:pt-0">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
