"use client";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import CardContact from "@/components/admin/Cards/CardContact";
import {
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Eye,
  CheckCircle2,
  RotateCcw,
  Trash2,
  X,
  Inbox,
  Mail,
  Phone,
  CalendarDays,
  UserRound,
  LoaderCircle,
  AlertCircle,
  FilterX,
  MessageSquareText,
  ExternalLink,
  Check,
  UserCheck,
  ShieldCheck,
} from "lucide-react";

type ContactStatus = "pending" | "treated";

interface ContactRecord {
  _id: string;
  fullname: string;
  email: string;
  phone: string;
  isClient: boolean;
  message: string;
  status: ContactStatus;
  treatedAt?: string;
  treatedBy?: {
    fname?: string;
    lname?: string;
    email?: string;
  } | null;
  createdAt: string;
  updatedAt: string;
}

interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

interface ContactStats {
  total: number;
  pending: number;
  treated: number;
  clients: number;
  nonClients: number;
}

interface ContactResponse {
  success: boolean;
  message?: string;
  data: ContactRecord[];
  pagination: Pagination;
}

const initialPagination: Pagination = {
  total: 0,
  page: 1,
  limit: 10,
  totalPages: 0,
  hasNextPage: false,
  hasPrevPage: false,
};

const initialStats: ContactStats = {
  total: 0,
  pending: 0,
  treated: 0,
  clients: 0,
  nonClients: 0,
};

const inputStyle = `
  h-11 w-full rounded-xl border px-3 text-xs font-medium
  outline-none transition-all
  border-[#E5E0D7] bg-[#FFFEFB] text-[#20232B]
  placeholder:text-[#9297A2] hover:border-[#C9C1B4]
  focus:border-[#1265F4] focus:ring-4 focus:ring-[#1265F4]/10
  dark:border-white/10 dark:bg-[#191A21] dark:text-[#F8F7F2]
  dark:placeholder:text-[#9296A3] dark:hover:border-white/20
`;

const surface =
  "border-[#E7E2D8] bg-[#FFFEFB] text-[#111318] shadow-[0_18px_55px_-35px_rgba(9,10,12,0.28)] dark:border-white/10 dark:bg-[#101116] dark:text-[#F8F7F2] dark:shadow-black/40";

const mutedText = "text-[#737987] dark:text-[#B8C2D1]";

const statusStyles: Record<ContactStatus, string> = {
  pending:
    "bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-400/10 dark:text-amber-300 dark:ring-amber-400/20",
  treated:
    "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-400/10 dark:text-emerald-300 dark:ring-emerald-400/20",
};

const formatDate = (date?: string) => {
  if (!date) return "—";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "—";

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsed);
};

const formatDateTime = (date?: string) => {
  if (!date) return "—";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "—";

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsed);
};

const getInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

function StatusBadge({ status }: { status: ContactStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold capitalize ring-1 ring-inset ${statusStyles[status]}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          status === "pending"
            ? "bg-amber-500"
            : "bg-emerald-500"
        }`}
      />
      {status}
    </span>
  );
}

function ContactDetail({
  label,
  icon: Icon,
  children,
}: {
  label: string;
  icon: typeof Mail;
  children: ReactNode;
}) {
  return (
    <div className="flex min-w-0 items-start gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-electric/10 text-brand-electric">
        <Icon size={16} />
      </span>

      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </p>

        <div className="mt-1 break-words text-xs font-semibold text-foreground">
          {children}
        </div>
      </div>
    </div>
  );
}

export default function GeneralContactPage() {
  const [contacts, setContacts] = useState<ContactRecord[]>([]);

  const [pagination, setPagination] =
    useState<Pagination>(initialPagination);

  const [stats, setStats] =
    useState<ContactStats>(initialStats);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [clientFilter, setClientFilter] = useState("");

  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const [limit, setLimit] = useState(10);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [busyId, setBusyId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [selectedContact, setSelectedContact] =
    useState<ContactRecord | null>(null);

  const [contactToDelete, setContactToDelete] =
    useState<ContactRecord | null>(null);

  const [refreshKey, setRefreshKey] = useState(0);

  // Fetch the current page of contacts.
  const fetchContacts = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams({
          page: String(pagination.page),
          limit: String(limit),
          sort,
        });

        if (search) params.set("search", search);
        if (status) params.set("status", status);
        if (clientFilter) params.set("isClient", clientFilter);

        const response = await fetch(
          `/api/contact?${params.toString()}`,
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
            signal,
          }
        );

        const result =
          (await response.json()) as ContactResponse;

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to load contact enquiries."
          );
        }

        setContacts(result.data ?? []);
        setPagination(result.pagination ?? initialPagination);
      } catch (err) {
        if (
          err instanceof Error &&
          err.name === "AbortError"
        ) {
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading enquiries."
        );
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [
      pagination.page,
      limit,
      search,
      status,
      clientFilter,
      sort,
      refreshKey,
    ]
  );

  // Retrieve aggregate counts independently of the displayed page.
  const fetchStats = useCallback(
    async (signal?: AbortSignal) => {
      try {
        const queries = [
          "",
          "status=pending",
          "status=treated",
          "isClient=true",
          "isClient=false",
        ];

        const results = await Promise.all(
          queries.map(async (query) => {
            const params = new URLSearchParams({
              page: "1",
              limit: "1",
            });

            if (query) {
              const [key, value] = query.split("=");
              params.set(key, value);
            }

            const response = await fetch(
              `/api/contact?${params.toString()}`,
              {
                method: "GET",
                credentials: "include",
                cache: "no-store",
                signal,
              }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
              throw new Error(
                result.message || "Unable to load contact statistics."
              );
            }

            return Number(result.pagination?.total ?? 0);
          })
        );

        if (signal?.aborted) return;

        setStats({
          total: results[0],
          pending: results[1],
          treated: results[2],
          clients: results[3],
          nonClients: results[4],
        });
      } catch (err) {
        if (
          err instanceof Error &&
          err.name === "AbortError"
        ) {
          return;
        }

        console.error("Contact statistics error:", err);
      }
    },
    []
  );

  useEffect(() => {
    const controller = new AbortController();

    fetchContacts(controller.signal);

    return () => controller.abort();
  }, [fetchContacts]);

  useEffect(() => {
    const controller = new AbortController();

    fetchStats(controller.signal);

    return () => controller.abort();
  }, [fetchStats, refreshKey]);

  // Debounced search.
  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const next = searchInput.trim();

      setSearch((previous) => {
        if (previous !== next) {
          setPagination((current) => ({
            ...current,
            page: 1,
          }));
        }

        return next;
      });
    }, 400);

    return () => window.clearTimeout(timeout);
  }, [searchInput]);

  const refresh = () => {
    setRefreshing(true);
    setRefreshKey((previous) => previous + 1);
  };

  const resetFilters = () => {
    setSearchInput("");
    setSearch("");
    setStatus("");
    setClientFilter("");
    setSort("newest");
    setLimit(10);

    setPagination((current) => ({
      ...current,
      page: 1,
    }));
  };

  const changePage = (page: number) => {
    setPagination((current) => ({
      ...current,
      page,
    }));
  };

  const updateStatus = async (contact: ContactRecord) => {
    const nextStatus: ContactStatus =
      contact.status === "pending" ? "treated" : "pending";

    setBusyId(contact._id);
    setError("");
    setNotice("");

    try {
      const response = await fetch(
        `/api/contact/${contact._id}`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: nextStatus,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to update enquiry status."
        );
      }

      setNotice(
        nextStatus === "treated"
          ? "Contact enquiry marked as treated."
          : "Contact enquiry reopened successfully."
      );

      setSelectedContact(null);
      setRefreshKey((previous) => previous + 1);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update enquiry status."
      );
    } finally {
      setBusyId(null);
    }
  };

  const deleteContact = async () => {
    if (!contactToDelete) return;

    const contact = contactToDelete;

    setDeletingId(contact._id);
    setError("");
    setNotice("");

    try {
      const response = await fetch(
        `/api/contact/${contact._id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to delete contact enquiry."
        );
      }

      setNotice("Contact enquiry deleted successfully.");
      setContactToDelete(null);
      setSelectedContact(null);

      if (contacts.length === 1 && pagination.page > 1) {
        setPagination((current) => ({
          ...current,
          page: current.page - 1,
        }));
      } else {
        setRefreshKey((previous) => previous + 1);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete contact enquiry."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const hasFilters = Boolean(
    search || status || clientFilter
  );

  const renderActions = (contact: ContactRecord) => (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={() => setSelectedContact(contact)}
        title="View contact"
        aria-label={`View contact from ${contact.fullname}`}
        className="flex h-8 w-8 items-center justify-center rounded-lg text-[#737987] transition-colors hover:bg-blue-50 hover:text-[#1265F4] dark:text-[#AAB6C8] dark:hover:bg-blue-400/10 dark:hover:text-blue-300"
      >
        <Eye size={16} />
      </button>

      <button
        type="button"
        onClick={() => updateStatus(contact)}
        disabled={busyId === contact._id}
        title={
          contact.status === "pending"
            ? "Mark as treated"
            : "Reopen enquiry"
        }
        aria-label={
          contact.status === "pending"
            ? `Mark ${contact.fullname}'s enquiry as treated`
            : `Reopen ${contact.fullname}'s enquiry`
        }
        className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors disabled:opacity-50 ${
          contact.status === "pending"
            ? "text-emerald-600 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-400/10"
            : "text-amber-600 hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-400/10"
        }`}
      >
        {busyId === contact._id ? (
          <LoaderCircle size={16} className="animate-spin" />
        ) : contact.status === "pending" ? (
          <CheckCircle2 size={16} />
        ) : (
          <RotateCcw size={16} />
        )}
      </button>

      <button
        type="button"
        onClick={() => setContactToDelete(contact)}
        title="Delete enquiry"
        aria-label={`Delete enquiry from ${contact.fullname}`}
        className="flex h-8 w-8 items-center justify-center rounded-lg text-[#9297A2] transition-colors hover:bg-red-50 hover:text-red-600 dark:text-[#AAB6C8] dark:hover:bg-red-400/10 dark:hover:text-red-300"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );

  return (
    <>
      <div className="space-y-6">
        {/* Page heading */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-brand-gold" />

              <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-brand-electric">
                Contact management
              </p>
            </div>

            <h1 className="text-2xl font-extrabold tracking-[-0.05em] text-foreground sm:text-3xl">
              General contact
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
              Review incoming messages, manage enquiries and keep track
              of conversations with prospective and existing clients.
            </p>
          </div>

          <button
            type="button"
            onClick={refresh}
            disabled={loading}
            className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-xl border border-brand-electric/20 bg-brand-electric/[0.06] px-4 text-xs font-bold text-brand-electric transition hover:border-brand-electric/40 hover:bg-brand-electric/10 disabled:cursor-not-allowed disabled:opacity-50 dark:border-brand-electric/30 dark:bg-brand-electric/10 dark:text-[#8BB6FF] dark:hover:bg-brand-electric/15 sm:self-auto"
          >
            <RefreshCw
              size={14}
              className={refreshing || loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Overview card */}
        <CardContact
          total={stats.total}
          pending={stats.pending}
          treated={stats.treated}
          clients={stats.clients}
          nonClients={stats.nonClients}
          loading={loading}
        />

        {/* Contact management table */}
        <section
          className={`relative min-w-0 overflow-hidden rounded-[26px] border shadow-sm ${surface}`}
        >
          {/* Table heading */}
          <div className="relative flex flex-col gap-4 border-b border-[#EAE5DC] bg-[radial-gradient(ellipse_at_top_right,rgba(18,101,244,0.075),transparent_42%)] px-5 py-6 dark:border-white/10 dark:bg-[radial-gradient(ellipse_at_top_right,rgba(18,101,244,0.14),transparent_42%)] sm:px-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-brand-gold shadow-[0_0_0_4px_rgba(244,190,40,0.12)]" />

                <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-brand-electric">
                  Inbox
                </p>
              </div>

              <h2 className="mt-2 text-xl font-extrabold tracking-[-0.04em] text-foreground sm:text-2xl">
                Contact enquiries
              </h2>

              <p className={`mt-1.5 text-xs leading-relaxed ${mutedText}`}>
                Review, manage and follow up on general contact submissions.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-2">
              <Inbox size={15} className="text-brand-electric" />

              <span className="text-xs font-semibold text-foreground">
                {pagination.total.toLocaleString("en-GB")} records
              </span>
            </div>
          </div>

          {/* Filters */}
          <div className="space-y-3 border-b border-[#EAE5DC] p-4 dark:border-white/10 sm:p-5 sm:px-6">
            <div className="flex flex-col gap-3 lg:flex-row">
              <div className="relative min-w-0 flex-1">
                <Search
                  size={16}
                  className={`pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 ${mutedText}`}
                />

                <input
                  type="search"
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder="Search name, email, phone or message..."
                  aria-label="Search contact enquiries"
                  className={`${inputStyle} pl-10`}
                />
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:w-[460px]">
                <select
                  value={status}
                  onChange={(event) => {
                    setStatus(event.target.value);

                    setPagination((current) => ({
                      ...current,
                      page: 1,
                    }));
                  }}
                  aria-label="Filter by status"
                  className={inputStyle}
                >
                  <option value="">All statuses</option>
                  <option value="pending">Pending</option>
                  <option value="treated">Treated</option>
                </select>

                <select
                  value={clientFilter}
                  onChange={(event) => {
                    setClientFilter(event.target.value);

                    setPagination((current) => ({
                      ...current,
                      page: 1,
                    }));
                  }}
                  aria-label="Filter by client type"
                  className={inputStyle}
                >
                  <option value="">All contacts</option>
                  <option value="true">Existing clients</option>
                  <option value="false">New prospects</option>
                </select>

                <button
                  type="button"
                  onClick={() => {
                    setSort((current) =>
                      current === "newest" ? "oldest" : "newest"
                    );

                    setPagination((current) => ({
                      ...current,
                      page: 1,
                    }));
                  }}
                  className="col-span-2 inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#E5E0D7] bg-[#FFFEFB] px-3 text-xs font-semibold text-[#555B68] transition-colors hover:bg-[#F5F2EB] dark:border-white/10 dark:bg-[#191A21] dark:text-[#D1D2D8] dark:hover:bg-white/[0.06] sm:col-span-1"
                >
                  <ArrowUpDown size={14} />
                  {sort === "newest" ? "Newest first" : "Oldest first"}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className={`flex items-center gap-2 text-[10px] ${mutedText}`}>
                <FilterX size={13} />

                {hasFilters
                  ? "Filtered contact results"
                  : "Showing all contact enquiries"}

                {search && (
                  <span className="rounded-md bg-blue-500/10 px-2 py-1 text-[#1265F4] dark:text-blue-300">
                    Search: {search}
                  </span>
                )}
              </div>

              {hasFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-[10px] font-bold text-[#1265F4] hover:underline dark:text-[#8BB6FF]"
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>

          {/* Feedback */}
          {error && (
            <div
              role="alert"
              className="mx-4 mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 dark:mx-6 dark:border-red-400/20 dark:bg-red-500/10 dark:text-red-300"
            >
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {notice && (
            <div
              role="status"
              className="mx-4 mt-4 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-700 dark:mx-6 dark:border-emerald-400/20 dark:bg-emerald-500/10 dark:text-emerald-300"
            >
              <span className="flex items-center gap-2">
                <CheckCircle2 size={15} />
                {notice}
              </span>

              <button
                type="button"
                onClick={() => setNotice("")}
                aria-label="Dismiss notification"
                className="shrink-0 rounded-md p-1 transition-colors hover:bg-emerald-500/10"
              >
                <X size={14} />
              </button>
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div className="space-y-3 p-5 sm:p-6">
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="h-[72px] animate-pulse rounded-xl bg-slate-100 dark:bg-[#252630]"
                />
              ))}
            </div>
          )}

          {/* Empty state */}
          {!loading && !error && contacts.length === 0 && (
            <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-[#9297A2] dark:bg-[#252630] dark:text-[#CBD5E1]">
                <Inbox size={24} />
              </span>

              <h3 className="mt-4 text-sm font-bold text-foreground">
                {hasFilters
                  ? "No matching enquiries"
                  : "No contact enquiries yet"}
              </h3>

              <p className={`mt-1 max-w-xs text-xs leading-relaxed ${mutedText}`}>
                {hasFilters
                  ? "Try changing your search or filters to find what you're looking for."
                  : "General contact form submissions will appear here."}
              </p>

              {hasFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-4 rounded-lg bg-brand-electric px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-electric-700"
                >
                  Clear filters
                </button>
              )}
            </div>
          )}

          {/* Results */}
          {!loading && contacts.length > 0 && (
            <>
              {/* Desktop table */}
              <div className="hidden w-full overflow-x-auto md:block">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="bg-[#F8F7F2] text-[#737987] dark:bg-[#191A21] dark:text-[#CBD5E1]">
                      {[
                        "Contact",
                        "Client type",
                        "Received",
                        "Status",
                        "Actions",
                      ].map((heading) => (
                        <th
                          key={heading}
                          className="whitespace-nowrap border-b border-[#E7E2D8] px-5 py-3 text-[10px] font-extrabold uppercase tracking-wider dark:border-white/10 sm:px-6"
                        >
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {contacts.map((item) => (
                      <tr
                        key={item._id}
                        className="transition-colors hover:bg-[#F5F2EB] dark:hover:bg-white/[0.035]"
                      >
                        <td className="min-w-[260px] border-b border-[#EEEAE2] px-5 py-[18px] dark:border-white/10 sm:px-6">
                          <div className="flex items-center gap-3">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1265F4]/10 text-xs font-extrabold text-[#1265F4] dark:text-[#8BB6FF]">
                              {getInitials(item.fullname)}
                            </span>

                            <div className="min-w-0">
                              <p className="truncate text-xs font-bold text-foreground">
                                {item.fullname}
                              </p>

                              <p className={`mt-1 truncate text-[10px] ${mutedText}`}>
                                {item.email}
                              </p>

                              <p className={`mt-0.5 truncate text-[10px] ${mutedText}`}>
                                {item.phone}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="border-b border-[#EEEAE2] px-5 py-[18px] dark:border-white/10 sm:px-6">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[10px] font-bold ${
                              item.isClient
                                ? "bg-blue-50 text-blue-700 dark:bg-blue-400/10 dark:text-blue-300"
                                : "bg-amber-50 text-amber-700 dark:bg-amber-400/10 dark:text-amber-300"
                            }`}
                          >
                            {item.isClient ? (
                              <UserCheck size={12} />
                            ) : (
                              <UserRound size={12} />
                            )}

                            {item.isClient ? "Existing client" : "New prospect"}
                          </span>
                        </td>

                        <td className={`whitespace-nowrap border-b border-[#EEEAE2] px-5 py-4 text-[11px] dark:border-white/10 sm:px-6 ${mutedText}`}>
                          {formatDate(item.createdAt)}
                        </td>

                        <td className="border-b border-[#EEEAE2] px-5 py-[18px] dark:border-white/10 sm:px-6">
                          <StatusBadge status={item.status} />
                        </td>

                        <td className="border-b border-[#EEEAE2] px-5 py-[18px] dark:border-white/10 sm:px-6">
                          {renderActions(item)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile contact cards */}
              <div className="space-y-3 p-4 md:hidden">
                {contacts.map((item) => (
                  <article
                    key={item._id}
                    className="rounded-2xl border border-[#E7E2D8] bg-[#F8F7F2] p-4 dark:border-white/10 dark:bg-[#191A21]"
                  >
                    <div className="flex items-start gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1265F4]/10 text-xs font-extrabold text-[#1265F4] dark:text-[#8BB6FF]">
                        {getInitials(item.fullname)}
                      </span>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold text-foreground">
                          {item.fullname}
                        </p>

                        <p className={`mt-1 break-all text-[10px] ${mutedText}`}>
                          {item.email}
                        </p>

                        <p className={`mt-1 text-[10px] ${mutedText}`}>
                          {item.phone}
                        </p>
                      </div>

                      <StatusBadge status={item.status} />
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E7E2D8] pt-3 dark:border-white/10">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-lg px-2 py-1 text-[9px] font-bold ${
                            item.isClient
                              ? "bg-blue-50 text-blue-700 dark:bg-blue-400/10 dark:text-blue-300"
                              : "bg-amber-50 text-amber-700 dark:bg-amber-400/10 dark:text-amber-300"
                          }`}
                        >
                          {item.isClient ? "Existing client" : "New prospect"}
                        </span>

                        <span className={`text-[10px] ${mutedText}`}>
                          {formatDate(item.createdAt)}
                        </span>
                      </div>

                      {renderActions(item)}
                    </div>

                    <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                      {item.message}
                    </p>
                  </article>
                ))}
              </div>
            </>
          )}

          {/* Pagination controls */}
          {!loading && pagination.total > 0 && (
            <div className="flex flex-col gap-3 border-t border-[#EAE5DC] px-4 py-4 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div className={`text-[10px] ${mutedText}`}>
                Showing{" "}
                <span className="font-bold text-foreground">
                  {(pagination.page - 1) * pagination.limit + 1}
                </span>{" "}
                to{" "}
                <span className="font-bold text-foreground">
                  {Math.min(
                    pagination.page * pagination.limit,
                    pagination.total
                  )}
                </span>{" "}
                of{" "}
                <span className="font-bold text-foreground">
                  {pagination.total}
                </span>{" "}
                enquiries
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                <select
                  value={limit}
                  onChange={(event) => {
                    setLimit(Number(event.target.value));

                    setPagination((current) => ({
                      ...current,
                      page: 1,
                    }));
                  }}
                  aria-label="Items per page"
                  className="h-9 rounded-lg border border-[#E5E0D7] bg-[#FFFEFB] px-2 text-[10px] font-semibold text-[#555B68] outline-none focus:border-brand-electric dark:border-white/10 dark:bg-[#191A21] dark:text-[#D1D2D8]"
                >
                  <option value={10}>10 per page</option>
                  <option value={20}>20 per page</option>
                  <option value={50}>50 per page</option>
                </select>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => changePage(pagination.page - 1)}
                    disabled={!pagination.hasPrevPage}
                    aria-label="Previous page"
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition hover:border-brand-electric hover:text-brand-electric disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={16} />
                  </button>

                  <span className="min-w-[76px] text-center text-[10px] font-semibold text-foreground">
                    Page {pagination.page} of {Math.max(1, pagination.totalPages)}
                  </span>

                  <button
                    type="button"
                    onClick={() => changePage(pagination.page + 1)}
                    disabled={!pagination.hasNextPage}
                    aria-label="Next page"
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition hover:border-brand-electric hover:text-brand-electric disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Contact details modal */}
      {selectedContact && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto bg-black/60 p-3 backdrop-blur-sm sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedContact(null);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-detail-heading"
            className="my-auto w-full max-w-2xl overflow-hidden rounded-3xl border border-border bg-card shadow-2xl"
          >
            <div className="h-1 bg-gradient-to-r from-brand-electric via-brand-electric/60 to-brand-gold" />

            <div className="flex items-start justify-between gap-4 border-b border-border p-5 sm:p-6">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-electric/10 text-sm font-extrabold text-brand-electric">
                  {getInitials(selectedContact.fullname)}
                </span>

                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-electric">
                    Contact enquiry
                  </p>

                  <h2
                    id="contact-detail-heading"
                    className="mt-1 truncate text-lg font-bold tracking-tight text-foreground"
                  >
                    {selectedContact.fullname}
                  </h2>

                  <div className="mt-2">
                    <StatusBadge status={selectedContact.status} />
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedContact(null)}
                aria-label="Close contact details"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition hover:bg-surface-subtle hover:text-foreground"
              >
                <X size={18} />
              </button>
            </div>

            <div className="max-h-[65vh] space-y-6 overflow-y-auto p-5 sm:p-6">
              <div className="grid gap-5 sm:grid-cols-2">
                <ContactDetail label="Email address" icon={Mail}>
                  <a
                    href={`mailto:${selectedContact.email}`}
                    className="inline-flex items-center gap-1 text-brand-electric hover:underline"
                  >
                    {selectedContact.email}
                    <ExternalLink size={11} />
                  </a>
                </ContactDetail>

                <ContactDetail label="Phone number" icon={Phone}>
                  <a
                    href={`tel:${selectedContact.phone}`}
                    className="inline-flex items-center gap-1 text-brand-electric hover:underline"
                  >
                    {selectedContact.phone}
                    <ExternalLink size={11} />
                  </a>
                </ContactDetail>

                <ContactDetail label="Contact type" icon={UserRound}>
                  {selectedContact.isClient
                    ? "Existing GFA client"
                    : "New prospect"}
                </ContactDetail>

                <ContactDetail label="Date received" icon={CalendarDays}>
                  {formatDateTime(selectedContact.createdAt)}
                </ContactDetail>
              </div>

              <div className="rounded-2xl border border-border bg-background p-4 sm:p-5">
                <div className="mb-3 flex items-center gap-2">
                  <MessageSquareText size={16} className="text-brand-electric" />

                  <h3 className="text-xs font-bold text-foreground">
                    Message
                  </h3>
                </div>

                <p className="whitespace-pre-wrap break-words text-sm leading-7 text-muted-foreground">
                  {selectedContact.message}
                </p>
              </div>

              {selectedContact.status === "treated" && (
                <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.04] p-4">
                  <div className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                      <ShieldCheck size={17} />
                    </span>

                    <div>
                      <p className="text-xs font-bold text-foreground">
                        Enquiry treated
                      </p>

                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {selectedContact.treatedAt
                          ? `Marked as treated on ${formatDateTime(selectedContact.treatedAt)}.`
                          : "This enquiry has been marked as treated."}
                      </p>

                      {selectedContact.treatedBy && (
                        <p className="mt-2 text-[10px] text-muted-foreground">
                          By{" "}
                          {[
                            selectedContact.treatedBy.fname,
                            selectedContact.treatedBy.lname,
                          ]
                            .filter(Boolean)
                            .join(" ") ||
                            selectedContact.treatedBy.email ||
                            "Administrator"}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col-reverse gap-2 border-t border-border bg-background/60 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <button
                type="button"
                onClick={() => {
                  setSelectedContact(null);
                  setContactToDelete(selectedContact);
                }}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl px-4 text-xs font-bold text-red-600 transition hover:bg-red-500/10 dark:text-red-400"
              >
                <Trash2 size={14} />
                Delete enquiry
              </button>

              <button
                type="button"
                onClick={() => updateStatus(selectedContact)}
                disabled={busyId === selectedContact._id}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-brand-electric px-5 text-xs font-bold text-white transition hover:bg-electric-700 disabled:opacity-50"
              >
                {busyId === selectedContact._id ? (
                  <LoaderCircle size={15} className="animate-spin" />
                ) : selectedContact.status === "pending" ? (
                  <Check size={15} />
                ) : (
                  <RotateCcw size={15} />
                )}

                {selectedContact.status === "pending"
                  ? "Mark as treated"
                  : "Reopen enquiry"}
              </button>
            </div>
          </section>
        </div>
      )}

      {/* Delete confirmation */}
      {contactToDelete && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-contact-heading"
            className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-500/10 text-red-600 dark:text-red-400">
              <Trash2 size={21} />
            </span>

            <h2
              id="delete-contact-heading"
              className="mt-5 text-lg font-bold tracking-tight text-foreground"
            >
              Delete this enquiry?
            </h2>

            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              You are about to permanently delete the contact enquiry from{" "}
              <span className="font-bold text-foreground">
                {contactToDelete.fullname}
              </span>
              . This action cannot be undone.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setContactToDelete(null)}
                disabled={deletingId === contactToDelete._id}
                className="h-10 rounded-xl border border-border px-4 text-xs font-bold text-foreground transition hover:bg-surface-subtle disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={deleteContact}
                disabled={deletingId === contactToDelete._id}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-red-600 px-5 text-xs font-bold text-white transition hover:bg-red-700 disabled:opacity-50"
              >
                {deletingId === contactToDelete._id ? (
                  <LoaderCircle size={15} className="animate-spin" />
                ) : (
                  <Trash2 size={14} />
                )}
                Delete permanently
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
