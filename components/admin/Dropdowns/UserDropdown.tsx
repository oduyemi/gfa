
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  LogOut,
  Settings,
  UserRound,
  ShieldCheck,
  ArrowUpRight,
  LoaderCircle,
} from "lucide-react";

interface AuthUser {
  _id: string;
  fname: string;
  lname: string;
  email: string;
  phone: string;
  role: "user" | "admin";
  image: string | null;
  imagePublicId: string | null;
  firstLogin: boolean;
  lastLogin: string | null;
}

interface MeResponse {
  user: AuthUser;
  firstLogin: boolean;
}

export const UserDropdown = () => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");

  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const fetchCurrentUser = useCallback(async (signal?: AbortSignal) => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/auth/me", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
        signal,
      });

      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to retrieve administrator details.");
      }

      const data: MeResponse = await response.json();

      if (!data.user || data.user.role !== "admin") {
        router.replace("/unauthorized");
        return;
      }

      setUser(data.user);
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;

      console.error("Unable to fetch current user:", err);
      setError("Unable to load account details.");
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, [router]);

  useEffect(() => {
    const controller = new AbortController();

    fetchCurrentUser(controller.signal);

    return () => controller.abort();
  }, [fetchCurrentUser]);

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDropdownOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);
    setError("");

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Unable to sign out.");
      }

      setDropdownOpen(false);
      router.replace("/admin/login");
      router.refresh();
    } catch (err) {
      console.error("Logout error:", err);
      setLoggingOut(false);
      setError("Sign out failed. Please try again.");
    }
  };

  const fullName = user
    ? `${user.fname} ${user.lname}`.trim()
    : "Administrator";

  const initials = user
    ? `${user.fname?.charAt(0) ?? ""}${user.lname?.charAt(0) ?? ""}`.toUpperCase()
    : "AD";

  return (
    <div ref={dropdownRef} className="relative">
      {/* Account trigger */}
      <button
        type="button"
        onClick={() => setDropdownOpen((previous) => !previous)}
        disabled={loading || !user}
        aria-expanded={dropdownOpen}
        aria-haspopup="menu"
        aria-controls="admin-account-menu"
        aria-label="Toggle administrator account menu"
        className="group flex items-center gap-2.5 rounded-2xl border border-transparent py-1.5 pl-1.5 pr-2 transition-all duration-200 hover:border-border hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-electric/50 disabled:cursor-wait disabled:opacity-60"
      >
        {/* Avatar */}
        <span className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-brand-electric/10 ring-1 ring-brand-electric/15">
          {user?.image ? (
            <Image
              src={user.image}
              alt=""
              fill
              sizes="40px"
              unoptimized
              className="object-cover"
            />
          ) : (
            <span className="text-xs font-bold tracking-wide text-brand-electric">
              {initials}
            </span>
          )}

          <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-card bg-emerald-500" />
        </span>

        {/* Identity */}
        <span className="hidden min-w-0 text-left lg:block">
          <span className="block max-w-36 truncate text-xs font-semibold text-foreground">
            {loading ? "Loading account..." : fullName}
          </span>
          <span className="mt-0.5 block max-w-36 truncate text-[10px] text-muted-foreground">
            {user?.email ?? "Administrator"}
          </span>
        </span>

        <ChevronDown
          size={15}
          strokeWidth={1.8}
          className={`hidden shrink-0 text-muted-foreground transition-transform duration-200 sm:block ${
            dropdownOpen ? "rotate-180 text-brand-electric" : "group-hover:text-foreground"
          }`}
        />
      </button>

      {/* Account menu */}
      <div
        id="admin-account-menu"
        role="menu"
        aria-label="Administrator account menu"
        aria-hidden={!dropdownOpen}
        className={`absolute right-0 top-full z-[100] mt-3 w-[min(19rem,calc(100vw-2rem))] origin-top-right rounded-2xl border border-border bg-card p-2 shadow-premium-md transition-all duration-200 ${
          dropdownOpen
            ? "visible translate-y-0 scale-100 opacity-100"
            : "pointer-events-none invisible -translate-y-2 scale-[0.97] opacity-0"
        }`}
      >
        {/* Profile summary */}
        <div className="relative overflow-hidden rounded-xl border border-border/70 bg-surface-subtle p-3.5">
          <div className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-brand-electric/10 blur-2xl" />

          <div className="relative flex items-center gap-3">
            <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-brand-electric/10 ring-1 ring-brand-electric/20">
              {user?.image ? (
                <Image
                  src={user.image}
                  alt=""
                  fill
                  sizes="48px"
                  unoptimized
                  className="object-cover"
                />
              ) : (
                <span className="text-sm font-bold tracking-wide text-brand-electric">
                  {initials}
                </span>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-foreground">
                {loading ? "Loading..." : fullName}
              </p>

              <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                {user?.email ?? " "}
              </p>

              <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-brand-electric/15 bg-brand-electric/5 px-2 py-1">
                <ShieldCheck
                  size={11}
                  className="text-brand-electric"
                />
                <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-brand-electric">
                  Administrator
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="mx-1 mt-2 rounded-lg border border-red-500/15 bg-red-500/5 px-3 py-2"
          >
            <p className="text-[11px] leading-relaxed text-red-500">
              {error}
            </p>
          </div>
        )}

        {/* Account navigation */}
        <div className="px-2 pb-1 pt-3">
          <p className="px-2 pb-1.5 text-[9px] font-bold uppercase tracking-[0.16em] text-muted-foreground/70">
            Account
          </p>

          <Link
            href="/admin/profile"
            role="menuitem"
            onClick={() => setDropdownOpen(false)}
            className="group flex items-center gap-3 rounded-xl px-2.5 py-2.5 transition-colors duration-200 hover:bg-brand-electric/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-electric/40"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-subtle text-muted-foreground transition-colors group-hover:bg-brand-electric/10 group-hover:text-brand-electric">
              <UserRound size={15} strokeWidth={1.8} />
            </span>

            <span className="min-w-0 flex-1">
              <span className="block text-xs font-semibold text-foreground">
                My profile
              </span>
              <span className="mt-0.5 block text-[10px] text-muted-foreground">
                View your personal information
              </span>
            </span>

            <ArrowUpRight
              size={14}
              className="text-muted-foreground/50 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-electric"
            />
          </Link>

          <Link
            href="/admin/settings"
            role="menuitem"
            onClick={() => setDropdownOpen(false)}
            className="group flex items-center gap-3 rounded-xl px-2.5 py-2.5 transition-colors duration-200 hover:bg-brand-electric/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-electric/40"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-subtle text-muted-foreground transition-colors group-hover:bg-brand-electric/10 group-hover:text-brand-electric">
              <Settings size={15} strokeWidth={1.8} />
            </span>

            <span className="min-w-0 flex-1">
              <span className="block text-xs font-semibold text-foreground">
                Account settings
              </span>
              <span className="mt-0.5 block text-[10px] text-muted-foreground">
                Manage your account preferences
              </span>
            </span>

            <ArrowUpRight
              size={14}
              className="text-muted-foreground/50 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-electric"
            />
          </Link>
        </div>

        {/* Sign out */}
        <div className="mx-2 my-2 border-t border-border" />

        <div className="px-2 pb-1">
          <button
            type="button"
            role="menuitem"
            onClick={handleLogout}
            disabled={loggingOut}
            className="group flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition-colors duration-200 hover:bg-red-500/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/30 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-red-500/5 text-red-500 transition-colors group-hover:bg-red-500/10">
              {loggingOut ? (
                <LoaderCircle size={15} className="animate-spin" />
              ) : (
                <LogOut size={15} strokeWidth={1.8} />
              )}
            </span>

            <span className="min-w-0 flex-1">
              <span className="block text-xs font-semibold text-red-500">
                {loggingOut ? "Signing out..." : "Sign out"}
              </span>
              <span className="mt-0.5 block text-[10px] text-muted-foreground">
                End your administrator session
              </span>
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
