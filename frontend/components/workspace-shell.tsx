"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  CircleUserRound,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  RadioTower,
} from "lucide-react";
import { useState } from "react";
import type { ReactNode } from "react";

import { Brand } from "@/components/brand";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { api, ApiError } from "@/lib/api/client";
import { cn } from "@/lib/utils";

const navigation = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/endpoints", label: "Monitored endpoints", icon: RadioTower },
];

interface WorkspaceShellProps {
  children: ReactNode;
}

export function WorkspaceShell({ children }: WorkspaceShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const signOut = async () => {
    setLoggingOut(true);
    setLogoutError("");
    try {
      await api.logout();
      router.replace("/login");
      router.refresh();
    } catch (error) {
      setLogoutError(
        error instanceof ApiError
          ? error.message
          : "We couldn't sign you out. Please try again.",
      );
    } finally {
      setLoggingOut(false);
    }
  };

  const navItems = navigation.map(({ href, label, icon: Icon }) => {
    const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
    return (
      <Link
        aria-current={active ? "page" : undefined}
        className={cn(
          "group flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
          active
            ? "bg-white/10 text-white"
            : "text-slate-400 hover:bg-white/[0.06] hover:text-slate-100",
        )}
        href={href}
        key={href}
      >
        <Icon
          aria-hidden="true"
          className={cn(
            "h-[18px] w-[18px]",
            active ? "text-teal-300" : "text-slate-500 group-hover:text-slate-300",
          )}
          strokeWidth={1.8}
        />
        {label}
      </Link>
    );
  });

  return (
    <div className="min-h-screen bg-canvas lg:flex">
      <aside className="hidden w-[252px] shrink-0 flex-col border-r border-white/[0.07] bg-ink-950 px-4 py-6 lg:flex">
        <div className="px-2">
          <Brand inverse />
        </div>
        <p className="mb-3 mt-10 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
          Workspace
        </p>
        <nav aria-label="Main navigation" className="space-y-1">
          {navItems}
        </nav>
        <div className="mt-auto">
          <div className="mb-4 rounded-lg border border-white/[0.07] bg-white/[0.035] p-3.5">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
              <Activity aria-hidden="true" className="h-4 w-4 text-teal-300" />
              Monitoring data
            </div>
            <p className="mt-2 text-xs leading-5 text-slate-500">
              Endpoint configuration is ready. Check history isn&apos;t available yet.
            </p>
          </div>
          <div className="flex items-center gap-3 border-t border-white/[0.08] px-2 pt-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-slate-300">
              <CircleUserRound aria-hidden="true" className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-200">Pulse account</p>
              <p className="text-xs text-slate-500">Session controls</p>
            </div>
            <button
              aria-label="Sign out"
              className="rounded-md p-2 text-slate-500 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300"
              disabled={loggingOut}
              onClick={signOut}
              title="Sign out"
              type="button"
            >
              {loggingOut ? (
                <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
              ) : (
                <LogOut aria-hidden="true" className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="border-b border-line bg-white lg:hidden">
          <div className="flex items-center justify-between px-4 py-3">
            <Brand />
            <Button
              aria-label="Sign out"
              disabled={loggingOut}
              onClick={signOut}
              size="sm"
              variant="ghost"
            >
              {loggingOut ? (
                <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
              ) : (
                <LogOut aria-hidden="true" className="h-4 w-4" />
              )}
              <span className="sr-only">Sign out</span>
            </Button>
          </div>
          <nav aria-label="Main navigation" className="flex gap-1 overflow-x-auto px-3 pb-3">
            {navigation.map(({ href, label, icon: Icon }) => {
              const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
              return (
                <Link
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-xs font-medium",
                    active
                      ? "bg-accent-50 text-accent-700"
                      : "text-slate-500 hover:bg-slate-100",
                  )}
                  href={href}
                  key={href}
                >
                  <Icon aria-hidden="true" className="h-4 w-4" />
                  {label}
                </Link>
              );
            })}
          </nav>
        </header>
        <main className="mx-auto w-full max-w-[1440px] px-4 py-7 sm:px-7 sm:py-9 lg:px-10 lg:py-10">
          {logoutError ? (
            <Alert className="mb-6" title="Sign out failed">
              {logoutError}
            </Alert>
          ) : null}
          {children}
        </main>
      </div>
    </div>
  );
}
