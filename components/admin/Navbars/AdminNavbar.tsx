"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Search, Menu, X, Command, Sun, Moon, ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTheme } from "@teispace/next-themes";
import { UserDropdown } from "@/components/admin/Dropdowns/UserDropdown";


interface NavbarProps {
  title?: string;
}


export const AdminNavbar = ({ title = "Dashboard" }: NavbarProps) => {
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [mounted, setMounted] = useState(false);

  const desktopSearchRef = useRef<HTMLInputElement>(null);
  const mobileSearchRef = useRef<HTMLInputElement>(null);

  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();

  const isDark = resolvedTheme === "dark";

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();

        if (window.matchMedia("(min-width: 1280px)").matches) {
          desktopSearchRef.current?.focus();
        } else {
          setMobileMenuOpen(false);
          setMobileSearchOpen(true);
        }
      }

      if (event.key === "Escape") {
        setMobileSearchOpen(false);
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleShortcut);

    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  useEffect(() => {
    if (mobileSearchOpen) {
      mobileSearchRef.current?.focus();
    }
  }, [mobileSearchOpen]);

  const toggleTheme = () => {
    setTheme(isDark ? "light" : "dark");
  };

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const query = searchQuery.trim();

    setMobileSearchOpen(false);
    setMobileMenuOpen(false);

    router.push(
      query
        ? `/admin/enquiries?search=${encodeURIComponent(query)}`
        : "/admin/enquiries"
    );
  };

  return (
    <header className="relative z-30 w-full px-4 pt-4 sm:px-6 lg:px-10">
      <div className="brand-container">
        <div className="relative flex min-h-[78px] items-center justify-between gap-3 overflow-visible rounded-2xl border border-border bg-card/90 px-4 shadow-premium-sm backdrop-blur-xl sm:px-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-[3px] overflow-hidden rounded-l-2xl"
          >
            <div className="h-full w-full bg-gradient-to-b from-brand-electric via-brand-electric/70 to-brand-gold" />
          </div>

          <div className="relative min-w-0 flex-1">
            <div className="mb-1.5 hidden items-center gap-2 sm:flex">
              <span className="h-1 w-1 rounded-full bg-border" />
              <span className="text-[10px] font-medium text-muted-foreground">
                Admin workspace
              </span>
            </div>

            <h1 className="truncate font-brand-display text-lg font-bold tracking-tight text-foreground sm:text-xl">
              {title}
            </h1>
          </div>

          {/* Desktop search */}
          <form
            role="search"
            onSubmit={handleSearch}
            className="hidden w-full max-w-[340px] xl:block"
          >
            <div className="group relative">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-brand-electric"
              />

              <input
                ref={desktopSearchRef}
                type="search"
                name="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Find an enquiry..."
                aria-label="Find an enquiry"
                className="h-11 w-full rounded-xl border border-border bg-surface-subtle pl-10 pr-16 text-xs text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-brand-electric focus:bg-card focus:ring-4 focus:ring-brand-electric/10"
              />

              <span className="pointer-events-none absolute right-3 top-1/2 flex -translate-y-1/2 items-center gap-1 rounded-md border border-border bg-card px-2 py-1 text-[9px] font-semibold text-muted-foreground">
                <Command size={10} />
                K
              </span>
            </div>
          </form>

          {/* Desktop actions */}
          <div className="hidden shrink-0 items-center gap-3 md:flex">
            <div className="h-8 w-px bg-border" />

            {/* Theme toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              disabled={!mounted}
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
              aria-pressed={isDark}
              title={isDark ? "Switch to light mode" : "Switch to dark mode"}
              className="group flex h-10 items-center gap-2 rounded-xl border border-border bg-surface-subtle px-3 text-muted-foreground transition-all duration-200 hover:border-brand-electric/30 hover:bg-brand-electric/5 hover:text-brand-electric focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-electric/40 disabled:opacity-50"
            >
              {mounted && isDark ? (
                <Sun size={16} strokeWidth={1.8} />
              ) : (
                <Moon size={16} strokeWidth={1.8} />
              )}

              <span className="hidden text-[11px] font-semibold lg:block">
                {mounted ? (isDark ? "Light mode" : "Dark mode") : "Theme"}
              </span>
            </button>

            <div className="h-8 w-px bg-border" />

            {/* Account */}
            <UserDropdown />
          </div>

          {/* Mobile actions */}
          <div className="flex shrink-0 items-center gap-1.5 md:hidden">
            <button
              type="button"
              onClick={toggleTheme}
              disabled={!mounted}
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
              aria-pressed={isDark}
              title={isDark ? "Switch to light mode" : "Switch to dark mode"}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface-subtle text-muted-foreground transition-colors hover:border-brand-electric/30 hover:bg-brand-electric/5 hover:text-brand-electric focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-electric/40 disabled:opacity-50"
            >
              {mounted && isDark ? (
                <Sun size={17} />
              ) : (
                <Moon size={17} />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileSearchOpen((previous) => !previous);
                setMobileMenuOpen(false);
              }}
              aria-label={mobileSearchOpen ? "Close search" : "Open search"}
              aria-expanded={mobileSearchOpen}
              className={`flex h-10 w-10 items-center justify-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-electric/40 ${
                mobileSearchOpen
                  ? "bg-brand-electric/10 text-brand-electric"
                  : "text-muted-foreground hover:bg-surface-subtle hover:text-foreground"
              }`}
            >
              {mobileSearchOpen ? <X size={18} /> : <Search size={18} />}
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen((previous) => !previous);
                setMobileSearchOpen(false);
              }}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-electric/40 ${
                mobileMenuOpen
                  ? "border-brand-electric/20 bg-brand-electric/10 text-brand-electric"
                  : "border-border text-foreground hover:bg-surface-subtle"
              }`}
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {/* Mobile search panel */}
        <div
          aria-hidden={!mobileSearchOpen}
          className={`grid transition-all duration-300 md:hidden ${
            mobileSearchOpen
              ? "mt-3 grid-rows-[1fr] opacity-100"
              : "pointer-events-none mt-0 grid-rows-[0fr] opacity-0"
          }`}
        >
          <div className="overflow-hidden">
            <form
              role="search"
              onSubmit={handleSearch}
              className="rounded-2xl border border-border bg-card p-3 shadow-premium-sm"
            >
              <label
                htmlFor="mobile-enquiry-search"
                className="mb-2 block px-1 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground"
              >
                Find an enquiry
              </label>

              <div className="flex items-center gap-2">
                <div className="relative min-w-0 flex-1">
                  <Search
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
                  />

                  <input
                    ref={mobileSearchRef}
                    id="mobile-enquiry-search"
                    type="search"
                    name="mobile-search"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Name, email or service..."
                    aria-label="Find an enquiry"
                    tabIndex={mobileSearchOpen ? 0 : -1}
                    className="h-11 w-full rounded-xl border border-border bg-surface-subtle pl-10 pr-3 text-xs text-foreground outline-none placeholder:text-muted-foreground focus:border-brand-electric focus:ring-4 focus:ring-brand-electric/10"
                  />
                </div>

                <button
                  type="submit"
                  className="flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-electric px-3.5 text-xs font-semibold text-white transition-colors hover:bg-electric-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-electric/40 focus-visible:ring-offset-2"
                >
                  Find
                  <ArrowRight size={14} />
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Mobile account panel */}
        <div
          aria-hidden={!mobileMenuOpen}
          className={`grid transition-all duration-300 md:hidden ${
            mobileMenuOpen
              ? "mt-3 grid-rows-[1fr] opacity-100"
              : "pointer-events-none mt-0 grid-rows-[0fr] opacity-0"
          }`}
        >
          <div className="overflow-hidden">
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-premium-sm">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand-gold" />
                  <p className="text-xs font-semibold text-foreground">
                    Your account
                  </p>
                </div>

                <p className="mt-1 text-[10px] text-muted-foreground">
                  Manage your profile and settings
                </p>
              </div>

              <UserDropdown />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
