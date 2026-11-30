"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";
import {
  Users,
  ShieldCheck,
  ShieldOff,
  UserRound,
  Search,
  RefreshCw,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Mail,
  Phone,
  CalendarDays,
  Clock3,
  AlertCircle,
  CheckCircle2,
  Shield,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

type UserRole = "admin" | "user";
type RoleFilter = "all" | UserRole;

interface AdminUser {
  _id: string;
  fname: string;
  lname: string;
  email: string;
  phone: string;
  role: UserRole;
  image?: string | null;
  firstLogin: boolean;
  lastLogin?: string | null;
  createdAt: string;
  updatedAt?: string;
}

interface UserStats {
  totalUsers: number;
  activeAdmins: number;
  regularUsers: number;
}

interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

interface AdminResponse {
  success?: boolean;
  data?: AdminUser[];
  currentUserId?: string;
  stats?: UserStats;
  pagination?: Pagination;
  message?: string;
  error?: string;
}

const DEFAULT_STATS: UserStats = {
  totalUsers: 0,
  activeAdmins: 0,
  regularUsers: 0,
};

const DEFAULT_PAGINATION: Pagination = {
  total: 0,
  page: 1,
  limit: 20,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
};

const formatDate = (date?: string | null) => {
  if (!date) return "Never";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsedDate);
};

const formatDateTime = (date?: string | null) => {
  if (!date) return "Never";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsedDate);
};

const getInitials = (user: AdminUser) =>
  `${user.fname?.charAt(0) ?? ""}${user.lname?.charAt(0) ?? ""}`.toUpperCase();

export default function CardAdmin() {
  const prefersReducedMotion = useReducedMotion();

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [stats, setStats] = useState<UserStats>(DEFAULT_STATS);
  const [pagination, setPagination] = useState<Pagination>(
    DEFAULT_PAGINATION
  );

  const [currentUserId, setCurrentUserId] = useState("");

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");

  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Debounce search.
  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [search]);

  // Reset pagination when role filter changes.
  useEffect(() => {
    setPage(1);
  }, [roleFilter]);

  // Fetch users.
  const fetchUsers = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: "20",
          role: roleFilter,
        });

        if (debouncedSearch) {
          params.set("search", debouncedSearch);
        }

        const response = await fetch(
          `/api/admin?${params.toString()}`,
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
            signal,
          }
        );

        const result: AdminResponse = await response.json();

        if (!response.ok) {
          throw new Error(
            result.error || "Unable to retrieve users."
          );
        }

        setUsers(result.data ?? []);
        setStats(result.stats ?? DEFAULT_STATS);
        setPagination(result.pagination ?? DEFAULT_PAGINATION);
        setCurrentUserId(result.currentUserId ?? "");
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while retrieving users."
        );
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [page, roleFilter, debouncedSearch]
  );

  useEffect(() => {
    const controller = new AbortController();

    fetchUsers(controller.signal);

    return () => controller.abort();
  }, [fetchUsers]);

  const refresh = () => {
    fetchUsers();
  };

  // Change user role.
  const handleRoleChange = async (user: AdminUser) => {
    if (user._id === currentUserId) {
      setError("You cannot change your own administrator role.");
      return;
    }

    const nextRole: UserRole =
      user.role === "admin" ? "user" : "admin";

    const actionMessage =
      nextRole === "admin"
        ? `Promote ${user.fname} ${user.lname} to administrator? They will gain access to the admin dashboard.`
        : `Deactivate ${user.fname} ${user.lname} as an administrator? Their account will remain, but they will lose admin access.`;

    if (!window.confirm(actionMessage)) return;

    setUpdatingId(user._id);
    setError("");
    setNotice("");

    try {
      const response = await fetch(
        `/api/admin/remove/${user._id}`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            role: nextRole,
          }),
        }
      );

      const result: AdminResponse = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Unable to update user role."
        );
      }

      setNotice(
        result.message ||
          (nextRole === "admin"
            ? "User promoted successfully."
            : "Administrator deactivated successfully.")
      );

      await fetchUsers();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update user role."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Permanently delete a user.
  const handleDelete = async (user: AdminUser) => {
    if (user._id === currentUserId) {
      setError("You cannot delete your own account from this page.");
      return;
    }

    const confirmed = window.confirm(
      `Permanently delete ${user.fname} ${user.lname} (${user.email})?\n\nThis action cannot be undone.`
    );

    if (!confirmed) return;

    setDeletingId(user._id);
    setError("");
    setNotice("");

    try {
      const response = await fetch(
        `/api/admin/remove/${user._id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const result: AdminResponse = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Unable to delete user."
        );
      }

      setNotice(result.message || "User deleted successfully.");

      // Move back a page if the deleted user was the only record there.
      if (users.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        await fetchUsers();
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete user."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const showingFrom =
    pagination.total === 0
      ? 0
      : (pagination.page - 1) * pagination.limit + 1;

  const showingTo = Math.min(
    pagination.page * pagination.limit,
    pagination.total
  );

  const roleFilters: {
    label: string;
    value: RoleFilter;
  }[] = [
    { label: "All users", value: "all" },
    { label: "Active admins", value: "admin" },
    { label: "Regular users", value: "user" },
  ];

  return (
    <motion.section
      initial={
        prefersReducedMotion
          ? false
          : { opacity: 0, y: 12 }
      }
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6"
    >
      {/* Overview cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {/* Total users */}
        <div className="group relative overflow-hidden rounded-2xl border border-border bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-white/[0.09] dark:bg-[#111318]">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground dark:text-white/50">
                Total users
              </p>

              <h3 className="mt-3 text-3xl font-bold tracking-tight text-foreground dark:text-white">
                {loading ? (
                  <span className="inline-block h-9 w-20 animate-pulse rounded-lg bg-slate-100 dark:bg-white/10" />
                ) : (
                  stats.totalUsers.toLocaleString()
                )}
              </h3>

              <p className="mt-2 text-xs text-muted-foreground dark:text-white/40">
                All registered accounts
              </p>
            </div>

            <div className="rounded-xl bg-brand-electric/10 p-3 text-brand-electric dark:bg-brand-electric/15">
              <Users size={21} />
            </div>
          </div>

          <div className="pointer-events-none absolute -bottom-8 -right-5 opacity-[0.04] dark:opacity-[0.07]">
            <Users size={120} />
          </div>
        </div>

        {/* Active admins */}
        <div className="group relative overflow-hidden rounded-2xl border border-border bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-white/[0.09] dark:bg-[#111318]">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground dark:text-white/50">
                Active admins
              </p>

              <h3 className="mt-3 text-3xl font-bold tracking-tight text-foreground dark:text-white">
                {loading ? (
                  <span className="inline-block h-9 w-20 animate-pulse rounded-lg bg-slate-100 dark:bg-white/10" />
                ) : (
                  stats.activeAdmins.toLocaleString()
                )}
              </h3>

              <p className="mt-2 text-xs text-muted-foreground dark:text-white/40">
                Accounts with administrator access
              </p>
            </div>

            <div className="rounded-xl bg-emerald-500/10 p-3 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
              <ShieldCheck size={21} />
            </div>
          </div>

          <div className="pointer-events-none absolute -bottom-8 -right-5 opacity-[0.04] dark:opacity-[0.07]">
            <ShieldCheck size={120} />
          </div>
        </div>

        {/* Regular users */}
        <div className="group relative overflow-hidden rounded-2xl border border-border bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-white/[0.09] dark:bg-[#111318] sm:col-span-2 xl:col-span-1">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground dark:text-white/50">
                Regular users
              </p>

              <h3 className="mt-3 text-3xl font-bold tracking-tight text-foreground dark:text-white">
                {loading ? (
                  <span className="inline-block h-9 w-20 animate-pulse rounded-lg bg-slate-100 dark:bg-white/10" />
                ) : (
                  stats.regularUsers.toLocaleString()
                )}
              </h3>

              <p className="mt-2 text-xs text-muted-foreground dark:text-white/40">
                Accounts without admin access
              </p>
            </div>

            <div className="rounded-xl bg-brand-gold/15 p-3 text-amber-600 dark:text-brand-gold">
              <UserRound size={21} />
            </div>
          </div>

          <div className="pointer-events-none absolute -bottom-8 -right-5 opacity-[0.04] dark:opacity-[0.07]">
            <UserRound size={120} />
          </div>
        </div>
      </div>

      {/* Main user management card */}
      <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm dark:border-white/[0.09] dark:bg-[#111318]">
        {/* Header */}
        <div className="flex flex-col gap-4 border-b border-border p-5 dark:border-white/[0.08] sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-brand-electric/10 p-2 text-brand-electric dark:bg-brand-electric/15">
                <Shield size={18} />
              </div>

              <h2 className="text-lg font-semibold text-foreground dark:text-white">
                User management
              </h2>
            </div>

            <p className="mt-2 text-sm text-muted-foreground dark:text-white/45">
              Manage registered users and administrator access.
            </p>
          </div>

          <button
            type="button"
            onClick={refresh}
            disabled={loading}
            className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-xl border border-border bg-white px-3 text-sm font-medium text-foreground transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/[0.1] dark:bg-[#1C2230] dark:text-white dark:hover:bg-white/[0.07] sm:self-auto"
          >
            <RefreshCw
              size={15}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Search and role filters */}
        <div className="flex flex-col gap-4 border-b border-border p-5 dark:border-white/[0.08]">
          <div className="relative w-full sm:max-w-md">
            <Search
              size={17}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground dark:text-white/35"
            />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, email or phone..."
              className="h-11 w-full rounded-xl border border-border bg-slate-50 pl-10 pr-4 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-brand-electric focus:ring-2 focus:ring-brand-electric/10 dark:border-white/[0.1] dark:bg-[#1C2230] dark:text-white dark:placeholder:text-white/30 dark:focus:border-brand-electric"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {roleFilters.map((filter) => {
              const active = roleFilter === filter.value;

              return (
                <button
                  key={filter.value}
                  type="button"
                  onClick={() => setRoleFilter(filter.value)}
                  className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                    active
                      ? "bg-brand-electric text-white shadow-sm"
                      : "border border-border bg-white text-muted-foreground hover:bg-slate-50 hover:text-foreground dark:border-white/[0.1] dark:bg-[#1C2230] dark:text-white/55 dark:hover:bg-white/[0.06] dark:hover:text-white"
                  }`}
                >
                  {filter.label}
                  {filter.value === "admin" && (
                    <span className="ml-2 opacity-75">
                      {stats.activeAdmins}
                    </span>
                  )}
                  {filter.value === "user" && (
                    <span className="ml-2 opacity-75">
                      {stats.regularUsers}
                    </span>
                  )}
                  {filter.value === "all" && (
                    <span className="ml-2 opacity-75">
                      {stats.totalUsers}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Error and success messages */}
        {error && (
          <div className="px-5 pt-4">
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">
              <AlertCircle size={17} className="mt-0.5 shrink-0" />
              <span>{error}</span>

              <button
                type="button"
                onClick={() => setError("")}
                aria-label="Dismiss error"
                className="ml-auto opacity-70 transition hover:opacity-100"
              >
                ×
              </button>
            </div>
          </div>
        )}

        {notice && (
          <div className="px-5 pt-4">
            <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300">
              <CheckCircle2
                size={17}
                className="mt-0.5 shrink-0"
              />
              <span>{notice}</span>

              <button
                type="button"
                onClick={() => setNotice("")}
                aria-label="Dismiss notification"
                className="ml-auto opacity-70 transition hover:opacity-100"
              >
                ×
              </button>
            </div>
          </div>
        )}

        {/* Users table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead>
              <tr className="border-b border-border bg-slate-50/80 dark:border-white/[0.08] dark:bg-[#171A22]">
                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground dark:text-white/45">
                  User
                </th>

                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground dark:text-white/45">
                  Role
                </th>

                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground dark:text-white/45">
                  Account
                </th>

                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground dark:text-white/45">
                  Last login
                </th>

                <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground dark:text-white/45">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-border dark:divide-white/[0.06]">
              {loading ? (
                Array.from({ length: 5 }).map((_, index) => (
                  <tr key={index}>
                    <td className="px-5 py-5">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 animate-pulse rounded-xl bg-slate-100 dark:bg-white/[0.07]" />

                        <div className="space-y-2">
                          <div className="h-3 w-32 animate-pulse rounded bg-slate-100 dark:bg-white/[0.07]" />
                          <div className="h-2.5 w-40 animate-pulse rounded bg-slate-100 dark:bg-white/[0.05]" />
                        </div>
                      </div>
                    </td>

                    {Array.from({ length: 4 }).map((_, cell) => (
                      <td key={cell} className="px-5 py-5">
                        <div className="h-3 w-20 animate-pulse rounded bg-slate-100 dark:bg-white/[0.07]" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : users.length > 0 ? (
                users.map((user, index) => {
                  const isAdmin = user.role === "admin";
                  const isCurrentUser = user._id === currentUserId;
                  const isUpdating = updatingId === user._id;
                  const isDeleting = deletingId === user._id;

                  return (
                    <motion.tr
                      key={user._id}
                      initial={
                        prefersReducedMotion
                          ? false
                          : { opacity: 0, y: 6 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.2,
                        delay: prefersReducedMotion
                          ? 0
                          : index * 0.025,
                      }}
                      className="group transition-colors hover:bg-slate-50/80 dark:hover:bg-white/[0.025]"
                    >
                      {/* User information */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {user.image ? (
                            <img
                              src={user.image}
                              alt={`${user.fname} ${user.lname}`}
                              className="h-10 w-10 shrink-0 rounded-xl border border-border object-cover dark:border-white/[0.1]"
                            />
                          ) : (
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-electric/10 text-xs font-bold text-brand-electric dark:bg-brand-electric/15">
                              {getInitials(user)}
                            </div>
                          )}

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="truncate text-sm font-semibold text-foreground dark:text-white">
                                {user.fname} {user.lname}
                              </p>

                              {isCurrentUser && (
                                <span className="rounded-md bg-brand-electric/10 px-1.5 py-0.5 text-[10px] font-semibold text-brand-electric">
                                  You
                                </span>
                              )}
                            </div>

                            <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground dark:text-white/40">
                              <Mail size={12} className="shrink-0" />
                              <span className="truncate">
                                {user.email}
                              </span>
                            </div>

                            {user.phone && (
                              <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground dark:text-white/35">
                                <Phone size={11} className="shrink-0" />
                                {user.phone}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Role */}
                      <td className="px-5 py-4">
                        {isAdmin ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400">
                            <ShieldCheck size={13} />
                            Active admin
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-600 dark:border-white/[0.1] dark:bg-white/[0.06] dark:text-white/55">
                            <UserRound size={13} />
                            Regular user
                          </span>
                        )}
                      </td>

                      {/* Account setup */}
                      <td className="px-5 py-4">
                        <div className="flex flex-col gap-1.5">
                          {user.firstLogin ? (
                            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-amber-50 px-2 py-1 text-[11px] font-medium text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">
                              <Clock3 size={12} />
                              Setup pending
                            </span>
                          ) : (
                            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-1 text-[11px] font-medium text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                              <CheckCircle2 size={12} />
                              Setup complete
                            </span>
                          )}

                          <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground dark:text-white/35">
                            <CalendarDays size={12} />
                            Joined {formatDate(user.createdAt)}
                          </span>
                        </div>
                      </td>

                      {/* Last login */}
                      <td className="px-5 py-4">
                        <span className="text-xs text-muted-foreground dark:text-white/55">
                          {formatDateTime(user.lastLogin)}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleRoleChange(user)}
                            disabled={
                              isCurrentUser ||
                              isUpdating ||
                              isDeleting
                            }
                            title={
                              isCurrentUser
                                ? "You cannot change your own role"
                                : isAdmin
                                  ? "Deactivate admin"
                                  : "Make admin"
                            }
                            className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
                              isAdmin
                                ? "border border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-400 dark:hover:bg-amber-500/15"
                                : "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400 dark:hover:bg-emerald-500/15"
                            }`}
                          >
                            {isUpdating ? (
                              <RefreshCw
                                size={14}
                                className="animate-spin"
                              />
                            ) : isAdmin ? (
                              <ShieldOff size={14} />
                            ) : (
                              <ShieldCheck size={14} />
                            )}

                            <span className="hidden lg:inline">
                              {isUpdating
                                ? "Updating"
                                : isAdmin
                                  ? "Deactivate"
                                  : "Make admin"}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(user)}
                            disabled={
                              isCurrentUser ||
                              isDeleting ||
                              isUpdating
                            }
                            aria-label={`Delete ${user.fname} ${user.lname}`}
                            title={
                              isCurrentUser
                                ? "You cannot delete your own account"
                                : "Delete user"
                            }
                            className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40 dark:text-white/45 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                          >
                            {isDeleting ? (
                              <RefreshCw
                                size={15}
                                className="animate-spin"
                              />
                            ) : (
                              <Trash2 size={15} />
                            )}
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="px-5 py-16 text-center">
                    <div className="mx-auto flex max-w-sm flex-col items-center">
                      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-white/[0.06] dark:text-white/30">
                        <Users size={23} />
                      </div>

                      <h3 className="text-sm font-semibold text-foreground dark:text-white">
                        {search
                          ? "No matching users"
                          : "No users found"}
                      </h3>

                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground dark:text-white/40">
                        {search
                          ? "Try a different name, email address or phone number."
                          : "There are no accounts matching this filter."}
                      </p>

                      {(search || roleFilter !== "all") && (
                        <button
                          type="button"
                          onClick={() => {
                            setSearch("");
                            setRoleFilter("all");
                          }}
                          className="mt-4 text-sm font-semibold text-brand-electric transition hover:underline"
                        >
                          Clear filters
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col gap-4 border-t border-border px-5 py-4 dark:border-white/[0.08] sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground dark:text-white/45">
            {pagination.total > 0 ? (
              <>
                Showing{" "}
                <span className="font-semibold text-foreground dark:text-white">
                  {showingFrom}–{showingTo}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-foreground dark:text-white">
                  {pagination.total.toLocaleString()}
                </span>{" "}
                users
              </>
            ) : (
              "No users to display"
            )}
          </p>

          <div className="flex items-center justify-between gap-3 sm:justify-end">
            <span className="text-xs text-muted-foreground dark:text-white/40">
              Page {pagination.page} of{" "}
              {Math.max(pagination.totalPages, 1)}
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setPage((current) => Math.max(1, current - 1))
                }
                disabled={
                  loading || !pagination.hasPreviousPage
                }
                aria-label="Previous page"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition hover:bg-slate-50 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/[0.1] dark:text-white/60 dark:hover:bg-white/[0.06] dark:hover:text-white"
              >
                <ChevronLeft size={17} />
              </button>

              <button
                type="button"
                onClick={() =>
                  setPage((current) => current + 1)
                }
                disabled={loading || !pagination.hasNextPage}
                aria-label="Next page"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition hover:bg-slate-50 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/[0.1] dark:text-white/60 dark:hover:bg-white/[0.06] dark:hover:text-white"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}